<?php
/**
 * Small template helpers.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * URL of a file in assets/.
 *
 * @param string $path Path relative to assets/.
 * @return string
 */
function fbf_asset( $path ) {
	return get_theme_file_uri( 'assets/' . ltrim( $path, '/' ) );
}

/**
 * Cache-busting version for a file in assets/.
 *
 * @param string $path Path relative to assets/.
 * @return string
 */
function fbf_ver( $path ) {
	$file = get_theme_file_path( 'assets/' . ltrim( $path, '/' ) );
	return file_exists( $file ) ? (string) filemtime( $file ) : FBF_VERSION;
}

/**
 * Very small CSS minifier for the inlined critical CSS.
 *
 * @param string $css CSS.
 * @return string
 */
function fbf_minify_css( $css ) {
	$css = preg_replace( '#/\*.*?\*/#s', '', $css );
	$css = preg_replace( '/\s+/', ' ', $css );
	$css = preg_replace( '/\s*([{};,>])\s*/', '$1', $css );
	$css = str_replace( ';}', '}', $css );
	return trim( $css );
}

/**
 * Meta description: the page excerpt when set, otherwise the company line.
 *
 * @return string
 */
function fbf_meta_description() {
	if ( is_singular() ) {
		$post = get_queried_object();
		if ( $post && has_excerpt( $post ) ) {
			return wp_strip_all_tags( get_the_excerpt( $post ) );
		}
	}
	return __( '5by5 is a full-service IT company in Saskatoon: websites, virtual and hybrid events, Microsoft Cloud and Power Platform, cybersecurity, and network and IT services.', 'fivebyfive' );
}

/**
 * Inline SVG icon. Icons are decorative (aria-hidden); the control around
 * them always carries the accessible name.
 *
 * @param string $name  Icon name.
 * @param string $class Extra class.
 * @return string
 */
function fbf_icon( $name, $class = '' ) {
	$paths = array(
		'arrow'     => '<path d="M5 12h14M13 6l6 6-6 6"/>',
		'arrow-out' => '<path d="M7 17 17 7M8 7h9v9"/>',
		'chevron'   => '<path d="m6 9 6 6 6-6"/>',
		'menu'      => '<path d="M4 7h16M4 12h16M4 17h16"/>',
		'close'     => '<path d="M6 6l12 12M18 6 6 18"/>',
		'search'    => '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
		'phone'     => '<path d="M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
		'mail'      => '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/>',
		'calendar'  => '<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
		'pin'       => '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
		'facebook'  => '<path d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.5A.5.5 0 0 1 14 8z"/>',
		'instagram' => '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.9" cy="7.1" r=".6" fill="currentColor"/>',
	);
	if ( ! isset( $paths[ $name ] ) ) {
		return '';
	}
	return sprintf(
		'<svg class="icon icon-%1$s %2$s" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%3$s</svg>',
		esc_attr( $name ),
		esc_attr( $class ),
		$paths[ $name ]
	);
}

/**
 * Brand logo image.
 *
 * @param string $variant white|black.
 * @param bool   $eager   Load eagerly (header) or lazily.
 * @return string
 */
function fbf_logo( $variant = 'white', $eager = true ) {
	return sprintf(
		'<img class="logo" src="%1$s" srcset="%1$s 240w, %2$s 360w" sizes="%3$s" width="240" height="123" alt="5by5" %4$s decoding="async">',
		esc_url( fbf_asset( 'img/logo-' . $variant . '-240.webp' ) ),
		esc_url( fbf_asset( 'img/logo-' . $variant . '.webp' ) ),
		$eager ? '(min-width: 64em) 118px, 100px' : '112px',
		$eager ? '' : 'loading="lazy"'
	);
}

/**
 * Page intro text: the excerpt when set.
 *
 * @param int|null $post_id Post ID.
 * @return string
 */
function fbf_intro( $post_id = null ) {
	$post = get_post( $post_id );
	if ( ! $post || ! has_excerpt( $post ) ) {
		return '';
	}
	return wp_strip_all_tags( get_the_excerpt( $post ) );
}

/**
 * Breadcrumb trail for the current page (without Home).
 *
 * @return array List of [label, url]; the last item is the current page.
 */
function fbf_crumbs() {
	if ( ! is_page() || is_front_page() ) {
		return array();
	}
	$post   = get_queried_object();
	$crumbs = array();
	if ( 'templates/solution.php' === get_page_template_slug( $post ) && ! $post->post_parent ) {
		$crumbs[] = array( __( 'Solutions', 'fivebyfive' ), '' );
	}
	foreach ( array_reverse( get_post_ancestors( $post ) ) as $ancestor ) {
		if ( 'templates/solution.php' === get_page_template_slug( $ancestor ) && empty( $crumbs ) ) {
			$crumbs[] = array( __( 'Solutions', 'fivebyfive' ), '' );
		}
		$crumbs[] = array( get_the_title( $ancestor ), get_permalink( $ancestor ) );
	}
	$crumbs[] = array( get_the_title( $post ), '' );
	return $crumbs;
}

/**
 * Attachment ID of an image imported by the Playground seed.
 *
 * @param string $file Seed file name, e.g. "network-it.webp".
 * @return int
 */
function fbf_media_id( $file ) {
	static $cache = array();
	if ( ! isset( $cache[ $file ] ) ) {
		$ids            = get_posts(
			array(
				'post_type'   => 'attachment',
				'post_status' => 'inherit',
				'meta_key'    => '_fbf_seed_file', // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value'  => $file, // phpcs:ignore WordPress.DB.SlowDBQuery
				'numberposts' => 1,
				'fields'      => 'ids',
			)
		);
		$cache[ $file ] = $ids ? (int) $ids[0] : 0;
	}
	return $cache[ $file ];
}

/**
 * Responsive <img> for a seeded image (empty string when missing).
 *
 * @param string $file  Seed file name.
 * @param string $sizes sizes attribute.
 * @param array  $attr  Extra attributes.
 * @return string
 */
function fbf_media_img( $file, $sizes, $attr = array() ) {
	$id = fbf_media_id( $file );
	if ( ! $id ) {
		return '';
	}
	return wp_get_attachment_image(
		$id,
		'full',
		false,
		array_merge(
			array(
				'sizes'    => $sizes,
				'loading'  => 'lazy',
				'decoding' => 'async',
			),
			$attr
		)
	);
}

/**
 * Shared content saved by the seed (testimonials, clients, tools).
 *
 * @param string      $set testimonials|clients|tools.
 * @param string|null $tag Only rows tagged with this solution page slug.
 * @return array
 */
function fbf_data( $set, $tag = null ) {
	$rows = get_option( 'fbf_' . $set, array() );
	if ( ! is_array( $rows ) ) {
		return array();
	}
	if ( null === $tag ) {
		return $rows;
	}
	return array_values(
		array_filter(
			$rows,
			function ( $row ) use ( $tag ) {
				return isset( $row['tags'] ) && in_array( $tag, (array) $row['tags'], true );
			}
		)
	);
}

/**
 * The five solution pages, in menu order, with their menu descriptions.
 *
 * @return array List of [ 'id', 'slug', 'title', 'url', 'desc' ].
 */
function fbf_solutions() {
	$out       = array();
	$locations = get_nav_menu_locations();
	if ( empty( $locations['primary'] ) ) {
		return $out;
	}
	foreach ( (array) wp_get_nav_menu_items( $locations['primary'] ) as $item ) {
		if ( ! $item->menu_item_parent || 'page' !== $item->object ) {
			continue;
		}
		$out[] = array(
			'id'    => (int) $item->object_id,
			'slug'  => get_post_field( 'post_name', $item->object_id ),
			'title' => $item->title,
			'url'   => $item->url,
			'desc'  => $item->description,
			'text'  => (string) get_post_meta( $item->object_id, '_fbf_summary', true ),
		);
	}
	return $out;
}

/**
 * Booking link for the current page: the page's own Microsoft Bookings
 * service when it has one, otherwise the general booking calendar.
 *
 * @return string
 */
function fbf_booking_url() {
	if ( is_page() ) {
		$url = get_post_meta( get_queried_object_id(), '_fbf_booking', true );
		if ( $url ) {
			return $url;
		}
	}
	return FBF_BOOKING_URL;
}

/**
 * Footer call-to-action wording, with per-page overrides from the seed.
 *
 * @return array kicker, title, text.
 */
function fbf_cta() {
	$cta = array(
		'kicker' => __( 'Have a project?', 'fivebyfive' ),
		'title'  => __( 'Book a call and get started.', 'fivebyfive' ),
		'text'   => __( 'We’ll provide you with the expert business advice and personalized IT solutions that will help you reach your goals.', 'fivebyfive' ),
	);
	if ( is_page() ) {
		foreach ( array_keys( $cta ) as $key ) {
			$value = get_post_meta( get_queried_object_id(), '_fbf_cta_' . $key, true );
			if ( $value ) {
				$cta[ $key ] = $value;
			}
		}
	}
	return $cta;
}

/**
 * The 5by5 address as a plain Google Maps link that opens in a new tab.
 * No embedded map: the link is the whole feature.
 *
 * @param string $class CSS class for the link.
 * @param string $label Optional visible label before the address.
 */
function fbf_address_link( $class = '', $label = '' ) {
	printf(
		'<a class="%1$s" href="%2$s" target="_blank" rel="noopener">%3$s%4$s<span class="reach__value">%5$s</span><span class="screen-reader-text">%6$s</span></a>',
		esc_attr( $class ),
		esc_url( FBF_MAPS_URL ),
		fbf_icon( 'pin' ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		$label ? '<span class="reach__label">' . esc_html( $label ) . '</span>' : '',
		esc_html( FBF_ADDRESS ),
		esc_html__( ', open 5by5’s address in Google Maps (opens in a new tab)', 'fivebyfive' )
	);
}

/**
 * A tool illustration (WebP, 640w and 1200w) from assets/img/tools.
 *
 * @param array  $tool  Tool row from the seed.
 * @param string $sizes sizes attribute.
 * @param bool   $eager Load eagerly (above the fold).
 * @return string
 */
function fbf_tool_img( $tool, $sizes, $eager = false ) {
	$base = 'img/tools/' . $tool['slug'];
	return sprintf(
		'<img src="%1$s" srcset="%1$s 640w, %2$s 1200w" sizes="%3$s" width="1200" height="750" alt="%4$s" %5$s decoding="async">',
		esc_url( fbf_asset( $base . '-640.webp' ) ),
		esc_url( fbf_asset( $base . '-1200.webp' ) ),
		esc_attr( $sizes ),
		esc_attr( $tool['alt'] ),
		$eager ? 'fetchpriority="high"' : 'loading="lazy"'
	);
}

/**
 * Organisation of a testimonial (falls back to the role line in older data).
 *
 * @param array $row Testimonial row.
 * @return string
 */
function fbf_quote_org( $row ) {
	return ! empty( $row['org'] ) ? $row['org'] : ( isset( $row['role'] ) ? $row['role'] : '' );
}
