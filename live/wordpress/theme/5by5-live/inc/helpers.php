<?php
/**
 * Template helpers: contact details, icons, images, service pages, shortcodes.
 *
 * @package FiveByFive_Live
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Public contact details (as published on 5by5.live).
 *
 * @return array
 */
function fbl_contact() {
	return array(
		'phone'      => '866.417.3326',
		'phone_tel'  => '+18664173326',
		'phone2'     => '844.417.3326',
		'phone2_tel' => '+18444173326',
		'email'      => 'web@5by5.ca',
		'street'     => '3 - 135 Wheeler St',
		'city'       => 'Saskatoon SK S7P 0A4',
		'maps'       => 'https://www.google.com/maps/search/?api=1&query=3-135+Wheeler+St+Saskatoon+SK',
		'facebook'   => 'https://www.facebook.com/5by5.live',
		'instagram'  => 'https://www.instagram.com/5by5.live/',
		'ca'         => 'https://5by5.ca/',
	);
}

/**
 * Inline SVG icons (decorative: always aria-hidden).
 *
 * @param string $name Icon name.
 * @return string
 */
function fbl_icon( $name ) {
	$icons = array(
		'arrow'     => '<svg aria-hidden="true" width="18" height="12" viewBox="0 0 18 12"><path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
		'arrow-lg'  => '<svg aria-hidden="true" width="22" height="14" viewBox="0 0 18 12"><path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
		'ext'       => '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12"><path d="M3.5 2.5h6v6M9.5 2.5 2.5 9.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
		'ext-md'    => '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M3.5 2.5h6v6M9.5 2.5 2.5 9.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
		'chevron'   => '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
		'tick'      => '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M2 8.5 6 12l8-8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
		'alert'     => '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.2v4.6M8 10.8v1" stroke="currentColor" stroke-width="1.8"/></svg>',
		'facebook'  => '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg>',
		'instagram' => '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Z"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>',
	);
	return isset( $icons[ $name ] ) ? $icons[ $name ] : '';
}

/**
 * Echo an icon (markup is static and trusted).
 *
 * @param string $name Icon name.
 */
function fbl_the_icon( $name ) {
	echo fbl_icon( $name ); // phpcs:ignore WordPress.Security.EscapeOutput
}

/** Signal meter markup (decorative). */
function fbl_meter() {
	return '<span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
}

/**
 * Attachment imported by the seed, by original file name.
 *
 * @param string $file File name, e.g. "team.webp".
 * @return int
 */
function fbl_attachment( $file ) {
	static $cache = array();
	if ( ! isset( $cache[ $file ] ) ) {
		$ids            = get_posts(
			array(
				'post_type'   => 'attachment',
				'post_status' => 'inherit',
				'meta_key'    => '_fbl_seed_file', // phpcs:ignore WordPress.DB.SlowDBQuery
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
 * A responsive image wrapped in a block element (the CSS sizes the img inside).
 *
 * @param int    $id    Attachment ID.
 * @param string $class Wrapper class.
 * @param string $sizes sizes attribute.
 * @param array  $args  eager (bool), alt (string|null), size (string).
 * @return string
 */
function fbl_image( $id, $class, $sizes, $args = array() ) {
	if ( ! $id ) {
		return '';
	}
	$args  = wp_parse_args(
		$args,
		array(
			'eager' => false,
			'alt'   => null,
			'size'  => 'full',
		)
	);
	$attrs = array(
		'sizes'    => $sizes,
		'decoding' => 'async',
		'loading'  => $args['eager'] ? false : 'lazy',
	);
	if ( $args['eager'] ) {
		$attrs['fetchpriority'] = 'high';
	}
	if ( null !== $args['alt'] ) {
		$attrs['alt'] = $args['alt'];
	}
	return '<div class="' . esc_attr( $class ) . '">' . wp_get_attachment_image( $id, $args['size'], false, $attrs ) . '</div>';
}

/** sizes attribute for the page hero image. */
function fbl_hero_sizes() {
	return is_front_page() ? '(max-width: 47.99em) 180vw, 100vw' : '(max-width: 47.99em) 100vw, 50vw';
}

/** Featured image used as the hero on the current page (0 when none). */
function fbl_hero_image_id() {
	if ( ! is_singular( 'page' ) || is_page_template( array( 'templates/contact.php', 'templates/quote.php' ) ) ) {
		return 0;
	}
	return (int) get_post_thumbnail_id( get_queried_object_id() );
}

/**
 * Page meta with a fallback.
 *
 * @param string   $key     Meta key without the _fbl_ prefix.
 * @param int|null $post_id Post ID.
 * @param string   $default Fallback.
 * @return string
 */
function fbl_meta( $key, $post_id = null, $default = '' ) {
	$value = get_post_meta( $post_id ? $post_id : get_the_ID(), '_fbl_' . $key, true );
	return '' !== (string) $value ? (string) $value : $default;
}

/**
 * The service pages, in menu order.
 *
 * @return WP_Post[]
 */
function fbl_service_pages() {
	return get_pages(
		array(
			'meta_key'    => '_wp_page_template', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'  => 'templates/service.php', // phpcs:ignore WordPress.DB.SlowDBQuery
			'sort_column' => 'menu_order',
		)
	);
}

/**
 * Image for a page's card (home services list, media rows): _fbl_card, else the featured image.
 *
 * @param int $post_id Page ID.
 * @return int
 */
function fbl_card_image( $post_id ) {
	$card = (int) get_post_meta( $post_id, '_fbl_card', true );
	return $card ? $card : (int) get_post_thumbnail_id( $post_id );
}

/**
 * Permalink of a page by path, or a fallback URL.
 *
 * @param string $path Page path.
 * @return string
 */
function fbl_page_url( $path ) {
	$page = get_page_by_path( $path );
	return $page ? get_permalink( $page ) : home_url( '/' . $path . '/' );
}

/**
 * Quote page URL, optionally pre-selecting a service.
 *
 * @param string $service Preset key used by forms.js.
 * @return string
 */
function fbl_quote_url( $service = '' ) {
	$url = fbl_page_url( 'request-a-quote' );
	return $service ? add_query_arg( 'service', $service, $url ) : $url;
}

/**
 * Breadcrumb trail for the current page.
 *
 * @param array $middle Extra crumbs as [ label => url ].
 */
function fbl_crumbs( $middle = array() ) {
	echo '<nav class="crumbs" aria-label="' . esc_attr__( 'Breadcrumb', 'fivebyfive-live' ) . '"><ol>';
	echo '<li><a href="' . esc_url( home_url( '/' ) ) . '">' . esc_html__( 'Home', 'fivebyfive-live' ) . '</a></li>';
	foreach ( $middle as $label => $url ) {
		echo '<li><a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></li>';
	}
	echo '<li aria-current="page">' . esc_html( get_the_title() ) . '</li></ol></nav>';
}

/* ---------- Shortcodes used inside page content ---------- */

/*
 * [fbl_img file="team.webp" class="proof-media" sizes="..." alt="..."]
 * Outputs a Media Library image imported by the seed, with srcset.
 */
add_shortcode(
	'fbl_img',
	function ( $atts ) {
		$atts = shortcode_atts(
			array(
				'file'  => '',
				'id'    => 0,
				'class' => 'proof-media',
				'sizes' => '(max-width: 61.99em) 100vw, 50vw',
				'alt'   => null,
			),
			$atts
		);
		$id   = $atts['id'] ? (int) $atts['id'] : fbl_attachment( $atts['file'] );
		return fbl_image( $id, $atts['class'], $atts['sizes'], array( 'alt' => $atts['alt'] ) );
	}
);

/* [fbl_tick] — the check mark used in lists. */
add_shortcode(
	'fbl_tick',
	function () {
		return fbl_icon( 'tick' );
	}
);

/* [fbl_arrow] — the arrow used in text links. */
add_shortcode(
	'fbl_arrow',
	function () {
		return fbl_icon( 'arrow' );
	}
);

/* [fbl_meter] — the five-bar signal meter. */
add_shortcode( 'fbl_meter', 'fbl_meter' );

/* [fbl_logo] — the green 5by5 clarifier logo from the theme. */
add_shortcode(
	'fbl_logo',
	function () {
		return '<div class="about-logo"><img src="' . esc_url( FBL_URI . '/assets/img/logo-clarifier-green-200.webp' ) . '" width="200" height="206" alt="' . esc_attr__( 'The 5by5 logo in green: the 5BY5 wordmark over a vintage microphone, with the words Audio, Video, Digital.', 'fivebyfive-live' ) . '" loading="lazy" decoding="async"></div>';
	}
);

/* [fbl_quote_url service="touring"] — link target for "Request a quote". */
add_shortcode(
	'fbl_quote_url',
	function ( $atts ) {
		$atts = shortcode_atts( array( 'service' => '' ), $atts );
		return esc_url( fbl_quote_url( $atts['service'] ) );
	}
);
