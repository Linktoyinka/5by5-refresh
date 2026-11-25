<?php
/**
 * Primary navigation walker.
 *
 * Parent items become disclosure buttons (aria-expanded + aria-controls),
 * so the Solutions submenu works with a keyboard, a screen reader and touch,
 * not only on hover. Submenu items show their menu-item description.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Disclosure-pattern nav walker.
 */
class FBF_Nav_Walker extends Walker_Nav_Menu {

	/**
	 * ID of the submenu about to open.
	 *
	 * @var string
	 */
	private $sub_id = '';

	/**
	 * Starts a submenu list.
	 *
	 * @param string   $output Output.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 */
	public function start_lvl( &$output, $depth = 0, $args = null ) {
		$output .= '<ul class="nav__sub" id="' . esc_attr( $this->sub_id ) . '">';
	}

	/**
	 * Ends a submenu list.
	 *
	 * @param string   $output Output.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 */
	public function end_lvl( &$output, $depth = 0, $args = null ) {
		$output .= '</ul>';
	}

	/**
	 * Starts an item.
	 *
	 * @param string   $output Output.
	 * @param WP_Post  $item   Menu item.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 * @param int      $id     ID.
	 */
	public function start_el( &$output, $item, $depth = 0, $args = null, $id = 0 ) {
		$classes      = empty( $item->classes ) ? array() : (array) $item->classes;
		$has_children = in_array( 'menu-item-has-children', $classes, true );
		$is_current   = in_array( 'current-menu-item', $classes, true );
		$is_ancestor  = in_array( 'current-menu-ancestor', $classes, true ) || in_array( 'current-menu-parent', $classes, true );

		$li_class = array( 0 === $depth ? 'nav__item' : 'nav__subitem' );
		if ( $has_children ) {
			$li_class[] = 'has-sub';
		}
		if ( $is_current || $is_ancestor ) {
			$li_class[] = 'is-current';
		}

		$output .= '<li class="' . esc_attr( implode( ' ', $li_class ) ) . '">';

		$title = apply_filters( 'the_title', $item->title, $item->ID ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
		$url   = $item->url;

		if ( $has_children && 0 === $depth ) {
			$this->sub_id = 'sub-' . (int) $item->ID;
			$has_link     = $url && '#' !== $url;
			if ( $has_link ) {
				$output .= sprintf(
					'<a class="nav__link" href="%1$s"%2$s>%3$s</a>',
					esc_url( $url ),
					$is_current ? ' aria-current="page"' : '',
					esc_html( $title )
				);
				$output .= sprintf(
					'<button class="nav__toggle nav__toggle--icon" type="button" aria-expanded="false" aria-controls="%1$s"><span class="screen-reader-text">%2$s</span>%3$s</button>',
					esc_attr( $this->sub_id ),
					/* translators: %s: menu item title. */
					esc_html( sprintf( __( '%s submenu', 'fivebyfive' ), $title ) ),
					fbf_icon( 'chevron' )
				);
			} else {
				$output .= sprintf(
					'<button class="nav__link nav__toggle" type="button" aria-expanded="false" aria-controls="%1$s">%2$s%3$s</button>',
					esc_attr( $this->sub_id ),
					esc_html( $title ),
					fbf_icon( 'chevron' )
				);
			}
			return;
		}

		$desc = ( $depth > 0 && ! empty( $item->description ) ) ? '<span class="nav__desc">' . esc_html( $item->description ) . '</span>' : '';

		$output .= sprintf(
			'<a class="%1$s" href="%2$s"%3$s><span class="nav__label">%4$s</span>%5$s</a>',
			0 === $depth ? 'nav__link' : 'nav__sublink',
			esc_url( $url ),
			$is_current ? ' aria-current="page"' : '',
			esc_html( $title ),
			$desc
		);
	}

	/**
	 * Ends an item.
	 *
	 * @param string   $output Output.
	 * @param WP_Post  $item   Menu item.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 */
	public function end_el( &$output, $item, $depth = 0, $args = null ) {
		$output .= '</li>';
	}
}
