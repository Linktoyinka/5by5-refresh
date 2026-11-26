<?php
/**
 * Menus rendered with the exact markup the stylesheet and site.js expect
 * (a disclosure button for the Services submenu, item descriptions, external link marks).
 *
 * @package FiveByFive_Live
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Menu items for a location as a two-level tree.
 *
 * @param string $location Theme location.
 * @return array
 */
function fbl_menu_tree( $location ) {
	$locations = get_nav_menu_locations();
	if ( empty( $locations[ $location ] ) ) {
		return array();
	}
	$items = wp_get_nav_menu_items( $locations[ $location ] );
	if ( ! $items ) {
		return array();
	}
	_wp_menu_item_classes_by_context( $items ); // Adds current-menu-item etc.
	$tree = array();
	foreach ( $items as $item ) {
		if ( ! $item->menu_item_parent ) {
			$tree[ $item->ID ] = array(
				'item'     => $item,
				'children' => array(),
			);
		}
	}
	foreach ( $items as $item ) {
		if ( $item->menu_item_parent && isset( $tree[ $item->menu_item_parent ] ) ) {
			$tree[ $item->menu_item_parent ]['children'][] = $item;
		}
	}
	return $tree;
}

/**
 * Is this menu item the current page?
 *
 * @param WP_Post $item Menu item.
 * @return bool
 */
function fbl_menu_is_current( $item ) {
	return in_array( 'current-menu-item', (array) $item->classes, true );
}

/**
 * Is a menu item's URL outside this site?
 *
 * @param WP_Post $item Menu item.
 * @return bool
 */
function fbl_menu_is_external( $item ) {
	$host = wp_parse_url( $item->url, PHP_URL_HOST );
	return $host && wp_parse_url( home_url(), PHP_URL_HOST ) !== $host;
}

/** Main navigation list (inside nav#site-nav). */
function fbl_primary_menu() {
	$tree = fbl_menu_tree( 'primary' );
	echo '<ul class="nav-list">';
	foreach ( $tree as $node ) {
		$item = $node['item'];
		if ( $node['children'] ) {
			$active = false;
			foreach ( $node['children'] as $child ) {
				$active = $active || fbl_menu_is_current( $child );
			}
			$sub_id = 'nav-' . sanitize_title( $item->title );
			echo '<li class="nav-item has-sub" data-group="' . esc_attr( sanitize_title( $item->title ) ) . '"' . ( $active ? ' data-active' : '' ) . '>';
			echo '<button class="sub-toggle" type="button" aria-expanded="false" aria-controls="' . esc_attr( $sub_id ) . '">' . esc_html( $item->title ) . fbl_icon( 'chevron' ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput
			echo '<ul class="sub-list" id="' . esc_attr( $sub_id ) . '">';
			foreach ( $node['children'] as $child ) {
				$classes = array_filter( (array) $child->classes );
				$is_all  = in_array( 'sub-all', $classes, true );
				$current = fbl_menu_is_current( $child ) ? ' aria-current="page"' : '';
				echo '<li' . ( $is_all ? ' class="sub-all"' : '' ) . '><a href="' . esc_url( $child->url ) . '"' . $current . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
				if ( $is_all ) {
					echo esc_html( $child->title );
				} else {
					echo '<strong>' . esc_html( $child->title ) . '</strong>';
					if ( $child->description ) {
						echo '<span>' . esc_html( $child->description ) . '</span>';
					}
				}
				echo '</a></li>';
			}
			echo '</ul></li>';
			continue;
		}
		$current = fbl_menu_is_current( $item ) ? ' aria-current="page"' : '';
		if ( fbl_menu_is_external( $item ) ) {
			$host = wp_parse_url( $item->url, PHP_URL_HOST );
			echo '<li class="nav-item"><a href="' . esc_url( $item->url ) . '" class="ext">' . esc_html( $item->title ) . fbl_icon( 'ext' ) . '<span class="sr">(' . esc_html( sprintf( /* translators: %s: host name */ __( 'on %s', 'fivebyfive-live' ), $host ) ) . ')</span></a></li>'; // phpcs:ignore WordPress.Security.EscapeOutput
		} else {
			echo '<li class="nav-item"><a href="' . esc_url( $item->url ) . '"' . $current . '>' . esc_html( $item->title ) . '</a></li>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
	}
	echo '</ul>';
}

/** Footer "Site" links (flat). */
function fbl_footer_menu() {
	$tree = fbl_menu_tree( 'footer' );
	echo '<ul class="footer-links">';
	foreach ( $tree as $node ) {
		$item = $node['item'];
		$note = '';
		if ( fbl_menu_is_external( $item ) ) {
			$note = ' <span class="sr">(' . esc_html( sprintf( /* translators: %s: host name */ __( 'on %s', 'fivebyfive-live' ), wp_parse_url( $item->url, PHP_URL_HOST ) ) ) . ')</span>';
		}
		echo '<li><a href="' . esc_url( $item->url ) . '">' . esc_html( $item->title ) . $note . '</a></li>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	echo '</ul>';
}
