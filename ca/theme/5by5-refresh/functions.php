<?php
/**
 * 5by5 Refresh theme functions.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'FBF_VERSION', '1.0.0' );

/** Public contact details, as published on 5by5.ca. */
define( 'FBF_BOOKING_URL', 'https://outlook.office365.com/owa/calendar/G5603b68821c7425a99663030c8500d11@objectified.com/bookings/' );
define( 'FBF_PHONE', '1.866.417.3326' );
define( 'FBF_PHONE_TEL', '+18664173326' );
define( 'FBF_EMAIL', 'web@5by5.ca' );
define( 'FBF_ADDRESS', '3 - 135 Wheeler St, Saskatoon, SK S7P 0A4' );
define( 'FBF_MAPS_URL', 'https://www.google.com/maps/search/?api=1&query=3-135+Wheeler+St+Saskatoon+SK' );

require get_template_directory() . '/inc/helpers.php';
require get_template_directory() . '/inc/class-fbf-nav-walker.php';
require get_template_directory() . '/inc/contact-form.php';

/** Theme supports and menus. */
add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'editor-styles' );

		add_image_size( 'fbf-wide', 1600, 0, false );
		add_image_size( 'fbf-card', 800, 600, true );
		add_image_size( 'fbf-sm', 640, 0, false );

		register_nav_menus(
			array(
				'primary'   => __( 'Primary navigation', 'fivebyfive' ),
				'solutions' => __( 'Footer: Solutions', 'fivebyfive' ),
				'legal'     => __( 'Footer: Legal', 'fivebyfive' ),
			)
		);
	}
);

/**
 * Styles: critical CSS is printed inline in <head>; the rest of the
 * stylesheet loads without blocking the first paint.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'fbf-main', fbf_asset( 'css/main.css' ), array(), fbf_ver( 'css/main.css' ) );
		wp_enqueue_script(
			'fbf-main',
			fbf_asset( 'js/main.js' ),
			array(),
			fbf_ver( 'js/main.js' ),
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);

		// Block library styles are not needed: the theme styles the few core blocks it uses.
		foreach ( array( 'wp-block-library', 'wp-block-library-theme', 'classic-theme-styles', 'global-styles', 'core-block-supports' ) as $handle ) {
			wp_dequeue_style( $handle );
		}
	},
	100
);

/** Load main.css without render blocking (critical CSS covers the first screen). */
add_filter(
	'style_loader_tag',
	function ( $tag, $handle, $href ) {
		if ( 'fbf-main' !== $handle || is_admin() ) {
			return $tag;
		}
		return sprintf(
			'<link rel="preload" id="fbf-main-css" href="%1$s" as="style" onload="this.onload=null;this.rel=\'stylesheet\'">' . "\n" .
			'<noscript><link rel="stylesheet" href="%1$s"></noscript>' . "\n",
			esc_url( $href )
		);
	},
	10,
	3
);

/** Inline critical CSS, preload fonts, icons and the js class. */
add_action(
	'wp_head',
	function () {
		echo "<script>document.documentElement.classList.add('js')</script>\n";
		foreach ( array( 'bricolage-grotesque-latin-wght-normal.woff2', 'public-sans-latin-wght-normal.woff2' ) as $font ) {
			echo '<link rel="preload" href="' . esc_url( fbf_asset( 'fonts/' . $font ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
		}
		$critical = get_theme_file_path( 'assets/css/critical.css' );
		if ( is_readable( $critical ) ) {
			$css = file_get_contents( $critical ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$css = str_replace( '../fonts/', fbf_asset( 'fonts/' ), $css );
			echo '<style id="fbf-critical">' . fbf_minify_css( $css ) . "</style>\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
		if ( ! has_site_icon() ) {
			echo '<link rel="icon" href="' . esc_url( fbf_asset( 'img/favicon-32.png' ) ) . '" sizes="32x32">' . "\n";
			echo '<link rel="apple-touch-icon" href="' . esc_url( fbf_asset( 'img/apple-touch-icon.png' ) ) . '">' . "\n";
		}
		echo '<meta name="theme-color" content="#0e1116">' . "\n";
		$desc = fbf_meta_description();
		if ( $desc ) {
			echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
		}
	},
	2
);

/** Concept build: keep it out of search engines. */
add_filter(
	'wp_robots',
	function ( $robots ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
		unset( $robots['max-image-preview'] );
		return $robots;
	}
);
add_action(
	'send_headers',
	function () {
		header( 'X-Robots-Tag: noindex, nofollow', true );
	}
);

/** Remove default head bloat. */
add_action(
	'init',
	function () {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
		remove_action( 'admin_print_styles', 'print_emoji_styles' );
		remove_action( 'wp_enqueue_scripts', 'wp_enqueue_emoji_styles' );
		remove_filter( 'wp_mail', 'wp_staticize_emoji_for_email' );
		add_filter( 'emoji_svg_url', '__return_false' );
		remove_action( 'wp_head', 'wp_generator' );
		remove_action( 'wp_head', 'rsd_link' );
		remove_action( 'wp_head', 'wlwmanifest_link' );
		remove_action( 'wp_head', 'wp_shortlink_wp_head' );
		remove_action( 'wp_head', 'rest_output_link_wp_head' );
		remove_action( 'template_redirect', 'rest_output_link_header', 11 );
		remove_action( 'template_redirect', 'wp_shortlink_header', 11 );
		remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );
		remove_action( 'wp_head', 'feed_links', 2 );
		remove_action( 'wp_head', 'feed_links_extra', 3 );
		remove_action( 'wp_enqueue_scripts', 'wp_enqueue_global_styles' );
		remove_action( 'wp_footer', 'wp_enqueue_global_styles', 1 );
		remove_action( 'wp_body_open', 'wp_global_styles_render_svg_filters' );
		remove_action( 'wp_head', 'wp_print_auto_sizes_contain_css_fix', 1 );
	}
);
add_filter(
	'wp_resource_hints',
	function ( $urls, $relation ) {
		if ( 'dns-prefetch' === $relation ) {
			$urls = array_filter(
				$urls,
				function ( $u ) {
					$href = is_array( $u ) ? ( isset( $u['href'] ) ? $u['href'] : '' ) : $u;
					$host = wp_parse_url( home_url(), PHP_URL_HOST );
					return false === strpos( $href, 's.w.org' ) && ( ! $host || false === strpos( $href, '//' . $host ) );
				}
			);
		}
		return $urls;
	},
	10,
	2
);
add_action(
	'wp_footer',
	function () {
		wp_dequeue_script( 'wp-embed' );
	}
);

/** Shorter, cleaner document titles. */
add_filter(
	'document_title_separator',
	function () {
		return '|';
	}
);

/** Body classes used by the header (dark hero pages get a transparent header). */
add_filter(
	'body_class',
	function ( $classes ) {
		$classes[] = 'fbf';
		return $classes;
	}
);

/** Slightly stronger WebP compression for generated image sizes. */
add_filter(
	'wp_editor_set_quality',
	function ( $quality, $mime ) {
		return 'image/webp' === $mime ? 74 : $quality;
	},
	10,
	2
);

/* theme.json exists only so groups render without the legacy inner wrapper; block CSS stays off. */
add_filter( 'should_load_separate_core_block_assets', '__return_false' );
add_filter( 'should_load_block_assets_on_demand', '__return_false' );

/** A mistyped address should show the 404 page, not jump to a guessed page. */
add_filter( 'do_redirect_guess_404_permalink', '__return_false' );
add_filter(
	'redirect_canonical',
	function ( $url ) {
		return is_404() ? false : $url;
	}
);




/*
 * Some servers (WordPress Playground among them) report a PHP_SELF that makes
 * WordPress drop its 404 for unknown pretty URLs and serve the home page.
 * If a pretty path matched no rewrite rule and set no query, it is a 404.
 */
add_action(
	'parse_request',
	function ( $wp ) {
		if ( '' !== $wp->request && empty( $wp->matched_rule ) && empty( $wp->query_vars ) && get_option( 'permalink_structure' ) ) {
			$wp->query_vars['error'] = '404';
		}
	}
);
