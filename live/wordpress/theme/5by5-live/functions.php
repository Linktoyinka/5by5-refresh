<?php
/**
 * 5by5 Live theme setup.
 *
 * Classic, hand-written theme. Front-end assets are shared with the static
 * build in live/static (synced by tools/build-theme.mjs).
 *
 * @package FiveByFive_Live
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'FBL_VERSION', '1.0.0' );
define( 'FBL_DIR', get_template_directory() );
define( 'FBL_URI', get_template_directory_uri() );

require FBL_DIR . '/inc/helpers.php';
require FBL_DIR . '/inc/navigation.php';
require FBL_DIR . '/inc/forms.php';

/* ---------- Theme supports and menus ---------- */
add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
		add_post_type_support( 'page', 'excerpt' );
		// A 1200px step between "large" (1024) and 1536, so phones at ~1.75x DPR get a right-sized hero.
		add_image_size( 'fbl-1200', 1200, 0, false );
		register_nav_menus(
			array(
				'primary' => __( 'Main menu', 'fivebyfive-live' ),
				'footer'  => __( 'Footer site links', 'fivebyfive-live' ),
			)
		);
	}
);

/* Smaller, sharper WebP files for the sizes WordPress generates. */
add_filter(
	'wp_editor_set_quality',
	function ( $quality, $mime ) {
		return 'image/webp' === $mime ? 72 : $quality;
	},
	10,
	2
);

/* ---------- Assets ---------- */
add_action(
	'wp_enqueue_scripts',
	function () {
		$css = '/assets/css/site.min.css';
		wp_enqueue_style( 'fbl-site', FBL_URI . $css, array(), (string) filemtime( FBL_DIR . $css ) );
		wp_enqueue_script( 'fbl-site', FBL_URI . '/assets/js/site.js', array(), (string) filemtime( FBL_DIR . '/assets/js/site.js' ), array( 'strategy' => 'defer', 'in_footer' => false ) );
		if ( is_page_template( array( 'templates/contact.php', 'templates/quote.php' ) ) ) {
			wp_enqueue_script( 'fbl-forms', FBL_URI . '/assets/js/forms.js', array(), (string) filemtime( FBL_DIR . '/assets/js/forms.js' ), array( 'strategy' => 'defer', 'in_footer' => false ) );
		}

		// This theme uses no blocks on the front end: drop the core block and global styles.
		foreach ( array( 'wp-block-library', 'wp-block-library-theme', 'classic-theme-styles', 'global-styles', 'core-block-supports' ) as $handle ) {
			wp_dequeue_style( $handle );
		}
	},
	100
);

/* Early head: JS flag, font preload, hero image preload, icons. */
add_action(
	'wp_head',
	function () {
		echo '<script>document.documentElement.classList.add("js")</script>' . "\n";
		printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( FBL_URI . '/assets/fonts/archivo-live.woff2' ) );
		$hero = fbl_hero_image_id();
		if ( $hero ) {
			$src    = wp_get_attachment_image_url( $hero, 'large' );
			$srcset = wp_get_attachment_image_srcset( $hero, 'full' );
			if ( $src && $srcset ) {
				printf(
					'<link rel="preload" as="image" href="%s" imagesrcset="%s" imagesizes="%s" fetchpriority="high">' . "\n",
					esc_url( $src ),
					esc_attr( $srcset ),
					esc_attr( fbl_hero_sizes() )
				);
			}
		}
		printf( '<meta name="theme-color" content="#0b0b0c">' . "\n" );
		$desc = '';
		if ( is_singular() && has_excerpt( get_queried_object_id() ) ) {
			$desc = get_the_excerpt( get_queried_object_id() );
		}
		if ( ! $desc ) {
			$desc = get_bloginfo( 'description' );
		}
		if ( $desc ) {
			printf( '<meta name="description" content="%s">' . "\n", esc_attr( wp_strip_all_tags( $desc ) ) );
		}
		if ( ! has_site_icon() ) {
			printf( '<link rel="icon" href="%s" sizes="32x32" type="image/png">' . "\n", esc_url( FBL_URI . '/assets/img/favicon-32.png' ) );
			printf( '<link rel="apple-touch-icon" href="%s">' . "\n", esc_url( FBL_URI . '/assets/img/apple-touch-icon.png' ) );
		}
	},
	1
);

/* ---------- Concept site: keep it out of search engines ---------- */
add_filter(
	'wp_robots',
	function () {
		return array(
			'noindex'  => true,
			'nofollow' => true,
		);
	},
	99
);
add_action(
	'send_headers',
	function () {
		header( 'X-Robots-Tag: noindex, nofollow', true );
	}
);

/* ---------- Trim the default head ---------- */
add_action(
	'init',
	function () {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
		remove_action( 'admin_print_styles', 'print_emoji_styles' );
		remove_filter( 'the_content_feed', 'wp_staticize_emoji' );
		remove_filter( 'wp_mail', 'wp_staticize_emoji_for_email' );
		add_filter( 'emoji_svg_url', '__return_false' );
		remove_action( 'wp_head', 'wp_generator' );
		remove_action( 'wp_head', 'rsd_link' );
		remove_action( 'wp_head', 'wlwmanifest_link' );
		remove_action( 'wp_head', 'wp_shortlink_wp_head' );
		remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );
		remove_action( 'wp_head', 'rest_output_link_wp_head' );
		remove_action( 'wp_head', 'feed_links_extra', 3 );
		remove_action( 'wp_head', 'wp_print_auto_sizes_contain_css_fix', 1 );
		remove_action( 'template_redirect', 'rest_output_link_header', 11 );
	}
);
add_filter( 'wp_img_tag_add_auto_sizes', '__return_false' );
add_filter( 'should_load_separate_core_block_assets', '__return_false' );
add_filter( 'do_redirect_guess_404_permalink', '__return_false' );

/* Body classes used by the stylesheet. */
add_filter(
	'body_class',
	function ( $classes ) {
		if ( is_front_page() ) {
			$classes[] = 'page-home';
		}
		if ( is_page_template( array( 'templates/contact.php', 'templates/quote.php' ) ) ) {
			$classes[] = 'page-form';
		}
		return $classes;
	}
);

/* Document title: "Page | 5by5 Live". */
add_filter(
	'document_title_separator',
	function () {
		return '|';
	}
);
