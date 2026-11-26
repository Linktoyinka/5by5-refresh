<?php
/**
 * Seeds the 5by5 Refresh concept site: options, pages, menus and media.
 *
 * Run by playground/blueprint.json after WordPress loads. Safe to run more
 * than once: existing pages, menus and images are reused, not duplicated.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';

$fbf_seed_dir = __DIR__;

/* Page content is trusted seed markup: keep block classes and inline spans intact. */
kses_remove_filters();

/* Playground has no mail server: install a must-use plugin that keeps outgoing mail (Tools > Captured mail). */
if ( ! is_dir( WPMU_PLUGIN_DIR ) ) {
	wp_mkdir_p( WPMU_PLUGIN_DIR );
}
copy( __DIR__ . '/mu-plugins/fbf-mail-capture.php', WPMU_PLUGIN_DIR . '/fbf-mail-capture.php' );

/* ---------- Options ---------- */
update_option( 'blogname', '5by5' );
update_option( 'blogdescription', 'Web, Cloud and IT Solutions' );
update_option( 'blog_public', '0' );
update_option( 'timezone_string', 'America/Regina' );
update_option( 'date_format', 'F j, Y' );
update_option( 'admin_email', 'web@5by5.ca' );
update_option( 'permalink_structure', '/%postname%/' );

/* ---------- Pages ---------- */

/**
 * Block markup for a page, from seed/content/<slug>.html when present.
 *
 * @param string $slug Page slug (parent/child uses a dash).
 * @return string
 */
function fbf_seed_content( $slug ) {
	$file = __DIR__ . '/content/' . str_replace( '/', '--', $slug ) . '.html';
	if ( ! is_readable( $file ) ) {
		return '';
	}
	$html = trim( file_get_contents( $file ) ); // phpcs:ignore
	$html = str_replace( '{{theme}}', get_template_directory_uri(), $html );
	return preg_replace_callback(
		'/\{\{media:([a-z0-9.-]+)\}\}/',
		function ( $m ) {
			$id = fbf_seed_image( $m[1], '' );
			return $id ? wp_get_attachment_image_url( $id, 'large' ) : '';
		},
		$html
	);
}

/**
 * Import one image from seed/img into the media library (once).
 *
 * @param string $file File name in seed/img.
 * @param string $alt  Alt text.
 * @return int Attachment ID or 0.
 */
function fbf_seed_image( $file, $alt ) {
	$existing = get_posts(
		array(
			'post_type'   => 'attachment',
			'meta_key'    => '_fbf_seed_file', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'  => $file, // phpcs:ignore WordPress.DB.SlowDBQuery
			'numberposts' => 1,
			'fields'      => 'ids',
		)
	);
	if ( $existing ) {
		if ( $alt && ! get_post_meta( $existing[0], '_wp_attachment_image_alt', true ) ) {
			update_post_meta( $existing[0], '_wp_attachment_image_alt', $alt );
		}
		return (int) $existing[0];
	}
	$src = __DIR__ . '/img/' . $file;
	if ( ! is_readable( $src ) ) {
		return 0;
	}
	$tmp = wp_tempnam( $file );
	copy( $src, $tmp );
	$id = media_handle_sideload(
		array(
			'name'     => $file,
			'tmp_name' => $tmp,
		),
		0,
		$alt
	);
	if ( is_wp_error( $id ) ) {
		@unlink( $tmp ); // phpcs:ignore
		return 0;
	}
	update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	update_post_meta( $id, '_fbf_seed_file', $file );
	return (int) $id;
}

$fbf_pages = array(
	/* slug => [ title, template, menu_order, image, image alt ] */
	'home'                               => array( 'Home', '', 0, '', '' ),
	'websites'                           => array( 'Websites', 'templates/solution.php', 10, 'website-development.webp', 'A designer sketching website page layouts at a desk, with wireframes on a large monitor' ),
	'websites/development'               => array( 'Website Development', 'templates/solution.php', 11, 'website-development.webp', 'A designer sketching website page layouts at a desk, with wireframes on a large monitor' ),
	'websites/hosting-and-maintenance'   => array( 'Website Hosting and Maintenance', 'templates/solution.php', 12, 'hosting-maintenance.webp', 'Code on three monitors in a dark, blue-lit room' ),
	'virtual-and-hybrid-events'          => array( 'Virtual and Hybrid Events', 'templates/solution.php', 20, 'telemiracle-2021.webp', 'Two 5by5 operators at the video switcher during Telemiracle 2021, with program monitors above' ),
	'microsoft-cloud-and-power-platform' => array( 'Microsoft Cloud and Power Platform', 'templates/solution.php', 30, 'microsoft-cloud.webp', 'A city skyline with cloud icons linked across the sky' ),
	'cybersecurity'                      => array( 'Cybersecurity', 'templates/solution.php', 40, 'cybersecurity.webp', 'A hand holding a tablet, overlaid with connected padlock icons' ),
	'network-and-it-services'            => array( 'Network and IT Services', 'templates/solution.php', 50, 'network-it.webp', 'A technician at a desk in a network operations room with wall-mounted monitors' ),
	'tools'                              => array( 'Tools', 'templates/tools.php', 60, '', '' ),
	'about-us'                           => array( 'About Us', 'templates/about.php', 70, 'whats-in-a-name.webp', 'The 5by5 logo in lime above a microphone emblem, with the words Audio, Video, Digital' ),
	'contact'                            => array( 'Contact Us', 'templates/contact.php', 80, '', '' ),
	'privacy-policy'                     => array( 'Privacy Policy', '', 90, '', '' ),
	'site-map'                           => array( 'Site Map', 'templates/sitemap.php', 100, '', '' ),
);

/* Remove the default sample content. */
foreach ( array( 'hello-world' => 'post', 'sample-page' => 'page' ) as $fbf_slug => $fbf_type ) {
	$fbf_old = get_page_by_path( $fbf_slug, OBJECT, $fbf_type );
	if ( $fbf_old ) {
		wp_delete_post( $fbf_old->ID, true );
	}
}
/* WordPress creates a draft privacy page; reuse its slug for ours. */
$fbf_draft_privacy = (int) get_option( 'wp_page_for_privacy_policy' );
if ( $fbf_draft_privacy && 'draft' === get_post_status( $fbf_draft_privacy ) ) {
	wp_delete_post( $fbf_draft_privacy, true );
}

$fbf_ids = array();
foreach ( $fbf_pages as $fbf_path => $fbf_page ) {
	list( $fbf_title, $fbf_template, $fbf_order, $fbf_img, $fbf_alt ) = $fbf_page;
	$fbf_parts  = explode( '/', $fbf_path );
	$fbf_slug   = end( $fbf_parts );
	$fbf_parent = count( $fbf_parts ) > 1 ? $fbf_ids[ $fbf_parts[0] ] : 0;
	$fbf_found  = get_page_by_path( $fbf_path );
	$fbf_data   = array(
		'post_type'    => 'page',
		'post_status'  => 'publish',
		'post_title'   => $fbf_title,
		'post_name'    => $fbf_slug,
		'post_parent'  => $fbf_parent,
		'menu_order'   => $fbf_order,
		'post_content' => fbf_seed_content( $fbf_path ),
		'post_excerpt' => trim( (string) @file_get_contents( __DIR__ . '/content/' . str_replace( '/', '--', $fbf_path ) . '.excerpt.txt' ) ), // phpcs:ignore
	);
	if ( $fbf_found ) {
		$fbf_data['ID'] = $fbf_found->ID;
		$fbf_id         = wp_update_post( $fbf_data );
	} else {
		$fbf_id = wp_insert_post( $fbf_data );
	}
	update_post_meta( $fbf_id, '_wp_page_template', $fbf_template ? $fbf_template : 'default' );
	if ( $fbf_img ) {
		$fbf_att = fbf_seed_image( $fbf_img, $fbf_alt );
		if ( $fbf_att ) {
			set_post_thumbnail( $fbf_id, $fbf_att );
		}
	}
	$fbf_ids[ $fbf_path ] = $fbf_id;
}

/* Per-page extras: footer call-to-action wording and the page's own booking link. */
$fbf_meta = json_decode( (string) file_get_contents( __DIR__ . '/data/page-meta.json' ), true ); // phpcs:ignore
foreach ( (array) $fbf_meta as $fbf_path => $fbf_fields ) {
	if ( ! isset( $fbf_ids[ $fbf_path ] ) ) {
		continue;
	}
	foreach ( $fbf_fields as $fbf_key => $fbf_value ) {
		update_post_meta( $fbf_ids[ $fbf_path ], '_fbf_' . $fbf_key, $fbf_value );
	}
}

/* Short summaries of each solution, shown on the home page. */
$fbf_summaries = json_decode( (string) file_get_contents( __DIR__ . '/data/solution-summaries.json' ), true ); // phpcs:ignore
foreach ( (array) $fbf_summaries as $fbf_slug => $fbf_summary ) {
	if ( isset( $fbf_ids[ $fbf_slug ] ) ) {
		update_post_meta( $fbf_ids[ $fbf_slug ], '_fbf_summary', $fbf_summary );
	}
}

update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $fbf_ids['home'] );
update_option( 'wp_page_for_privacy_policy', $fbf_ids['privacy-policy'] );

/* Case-study photos used by the home page and case study pages. */
$fbf_case_images = array(
	'dingwall-guitars.webp'      => 'A Dingwall bass guitar with a turquoise burl top, shown on the Dingwall Guitars website',
	'dance-city-promotions.webp' => 'The Dance City Promotions watercolour logo',
	'telemiracle-2021.webp'      => 'Two 5by5 operators at the video switcher during Telemiracle 2021, with program monitors above',
	'verigrain.webp'             => 'Three Verigrain app screens showing how to create a digital record and take an accurate grain sample',
);
foreach ( $fbf_case_images as $fbf_file => $fbf_alt ) {
	fbf_seed_image( $fbf_file, $fbf_alt );
}

/* ---------- Shared content: case studies, testimonials, clients, tools ---------- */
foreach ( array( 'case-studies', 'testimonials', 'clients', 'tools' ) as $fbf_set ) {
	$fbf_json = __DIR__ . '/data/' . $fbf_set . '.json';
	if ( is_readable( $fbf_json ) ) {
		$fbf_rows = json_decode( file_get_contents( $fbf_json ), true ); // phpcs:ignore
		if ( is_array( $fbf_rows ) ) {
			update_option( 'fbf_' . str_replace( '-', '_', $fbf_set ), $fbf_rows, false );
		}
	}
}

/* ---------- Menus ---------- */

/**
 * Create (or empty and refill) a nav menu.
 *
 * @param string $name Menu name.
 * @return int Menu ID.
 */
function fbf_seed_menu( $name ) {
	$menu = wp_get_nav_menu_object( $name );
	if ( $menu ) {
		foreach ( (array) wp_get_nav_menu_items( $menu->term_id ) as $item ) {
			wp_delete_post( $item->ID, true );
		}
		return (int) $menu->term_id;
	}
	return (int) wp_create_nav_menu( $name );
}

/**
 * Add a page item to a menu.
 *
 * @param int    $menu   Menu ID.
 * @param int    $page   Page ID.
 * @param int    $parent Parent menu item ID.
 * @param string $desc   Description shown in the submenu.
 * @param string $title  Optional label.
 * @return int Menu item ID.
 */
function fbf_seed_page_item( $menu, $page, $parent = 0, $desc = '', $title = '' ) {
	return (int) wp_update_nav_menu_item(
		$menu,
		0,
		array(
			'menu-item-object-id'   => $page,
			'menu-item-object'      => 'page',
			'menu-item-type'        => 'post_type',
			'menu-item-status'      => 'publish',
			'menu-item-parent-id'   => $parent,
			'menu-item-description' => $desc,
			'menu-item-title'       => $title,
		)
	);
}

$fbf_solutions = array(
	'websites'                           => 'Sites that complement your brand and stand the test of time.',
	'virtual-and-hybrid-events'          => 'Production for in-person, fully online and hybrid events.',
	'microsoft-cloud-and-power-platform' => 'Cloud servers, email and files, paired with workflow automation.',
	'cybersecurity'                      => 'Prevention, secure system design, and recovery if an incident occurs.',
	'network-and-it-services'            => 'Network design, capacity, user management and remote access.',
);

$fbf_primary = fbf_seed_menu( 'Primary' );
fbf_seed_page_item( $fbf_primary, $fbf_ids['home'] );
$fbf_sol_parent = (int) wp_update_nav_menu_item(
	$fbf_primary,
	0,
	array(
		'menu-item-title'  => 'Solutions',
		'menu-item-url'    => '#',
		'menu-item-type'   => 'custom',
		'menu-item-status' => 'publish',
	)
);
foreach ( $fbf_solutions as $fbf_slug => $fbf_desc ) {
	fbf_seed_page_item( $fbf_primary, $fbf_ids[ $fbf_slug ], $fbf_sol_parent, $fbf_desc );
}
fbf_seed_page_item( $fbf_primary, $fbf_ids['tools'] );
fbf_seed_page_item( $fbf_primary, $fbf_ids['about-us'] );
fbf_seed_page_item( $fbf_primary, $fbf_ids['contact'] );

$fbf_footer = fbf_seed_menu( 'Footer Solutions' );
foreach ( array_keys( $fbf_solutions ) as $fbf_slug ) {
	fbf_seed_page_item( $fbf_footer, $fbf_ids[ $fbf_slug ] );
}

$fbf_legal = fbf_seed_menu( 'Legal' );
fbf_seed_page_item( $fbf_legal, $fbf_ids['privacy-policy'] );
fbf_seed_page_item( $fbf_legal, $fbf_ids['site-map'] );

set_theme_mod(
	'nav_menu_locations',
	array(
		'primary'   => $fbf_primary,
		'solutions' => $fbf_footer,
		'legal'     => $fbf_legal,
	)
);

flush_rewrite_rules();

echo "5by5 seed complete.\n";
