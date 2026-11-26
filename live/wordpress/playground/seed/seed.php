<?php
/**
 * Seeds the 5by5 Live concept site: options, photos, pages, menus, front page.
 *
 * Run by playground/blueprint.json after the theme is active. On a real host,
 * run it once with WP-CLI:  wp eval-file wp-content/fbl-seed/seed.php
 * (upload this seed folder to wp-content/fbl-seed first). Safe to run again:
 * pages, menus and images are updated, not duplicated.
 *
 * @package FiveByFive_Live
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';

// The content uses SVG, data attributes and shortcodes in Custom HTML blocks.
kses_remove_filters();

/* ---------- Options ---------- */
update_option( 'blogname', '5by5 Live' );
update_option( 'blogdescription', 'Touring audio, webcasting and AV installs, Saskatoon' );
update_option( 'blog_public', '0' ); // Search engine visibility off (concept site).
update_option( 'timezone_string', 'America/Regina' );
update_option( 'date_format', 'F j, Y' );
update_option( 'permalink_structure', '/%postname%/' );
update_option( 'default_comment_status', 'closed' );
update_option( 'default_ping_status', 'closed' );
if ( ! get_option( 'admin_email' ) || 'admin@localhost.com' === get_option( 'admin_email' ) ) {
	update_option( 'admin_email', 'web@5by5.ca' );
}

/* ---------- Photos (optimised WebP from live/static) ---------- */
$fbl_photos = array(
	'foh-gala.webp'       => 'A 5by5 engineer mixing on a digital console at a gala dinner, with the room\'s channel meters glowing on a laptop beside her.',
	'crew-laptops.webp'   => '5by5 crew working at a row of laptops backstage behind a black curtain.',
	'webcast-camera.webp' => 'A camera operator in silhouette filming performers on a blue-lit stage.',
	'concert-crowd.webp'  => 'A crowd with raised hands in front of a lit concert stage.',
	'camera-rig.webp'     => 'A camera operator with a cinema camera rig filming in a large lit hall.',
	'team.webp'           => 'The 5by5 team laughing around the audio desk and camera tripod in a hotel ballroom before an event.',
);

/**
 * Import one photo into the Media Library (once).
 *
 * @param string $file File name in seed/img.
 * @param string $alt  Alt text.
 * @return int
 */
function fbl_seed_image( $file, $alt ) {
	$existing = get_posts(
		array(
			'post_type'   => 'attachment',
			'post_status' => 'inherit',
			'meta_key'    => '_fbl_seed_file', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'  => $file, // phpcs:ignore WordPress.DB.SlowDBQuery
			'numberposts' => 1,
			'fields'      => 'ids',
		)
	);
	if ( $existing ) {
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
		echo 'Image import failed for ' . esc_html( $file ) . ': ' . esc_html( $id->get_error_message() ) . "\n";
		return 0;
	}
	update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	update_post_meta( $id, '_fbl_seed_file', $file );
	return (int) $id;
}

$fbl_img = array();
foreach ( $fbl_photos as $fbl_file => $fbl_alt ) {
	$fbl_img[ $fbl_file ] = fbl_seed_image( $fbl_file, $fbl_alt );
}

/* ---------- Pages ---------- */

/**
 * Page content from seed/content/<slug>.html.
 *
 * @param string $slug Page slug.
 * @return string
 */
function fbl_seed_content( $slug ) {
	$file = __DIR__ . '/content/' . $slug . '.html';
	return is_readable( $file ) ? trim( file_get_contents( $file ) ) : ''; // phpcs:ignore
}

$fbl_pages = array(
	'home'                   => array(
		'title'    => 'Home',
		'template' => '',
		'order'    => 0,
		'image'    => 'foh-gala.webp',
		'excerpt'  => '5by5 Live is the production crew of 5by5 in Saskatoon. We mix touring bands, webcast conferences and concerts, and install sound systems of every scale.',
		'meta'     => array(
			'kicker'        => 'Five by five: radio shorthand for loud and clear.',
			'h1'            => 'Live sound, streams and installs that come through <em>loud and clear.</em>',
			'rundown'       => 'Concerts, Festivals, Conferences, Telethons, Live recording',
			'services_h'    => 'Four desks, <br>one crew.',
			'services_text' => 'Live performance, live recording, streaming and installs. Our team has worked concerts, festivals, conferences and telethons, and adapts to whatever the room throws at it.',
		),
	),
	'media-production'       => array(
		'title'    => 'Media production',
		'template' => 'templates/media.php',
		'order'    => 10,
		'image'    => 'foh-gala.webp',
		'excerpt'  => 'High-quality audio production, video production and tour management for affordable rates, plus live streaming and installations of every scale.',
		'meta'     => array(
			'sub' => 'Audio. Video. Streaming. Installs.',
		),
	),
	'5by5-touring'           => array(
		'title'    => '5by5 Touring',
		'template' => 'templates/service.php',
		'order'    => 11,
		'image'    => 'concert-crowd.webp',
		'excerpt'  => 'High-quality audio production, video production and tour management for affordable rates.',
		'meta'     => array(
			'sub'             => 'Audio, video and tour management.',
			'quote_service'   => 'touring',
			'secondary_label' => 'Meet the engineer',
			'secondary_href'  => '#engineer',
			'label'           => 'Touring',
			'nav_desc'        => 'Audio, video and tour management',
			'summary'         => 'Audio, video and tour management at affordable rates, led by engineer Dean Friesen.',
			'feature_title'   => '5by5 Touring',
			'long'            => 'Audio, video and tour management. Our lead audio engineer, Dean Friesen, has a long history with Canadian bands and musicians, from Eileen Laverty to The Northern Pikes.',
		),
	),
	'webcasting'             => array(
		'title'    => 'Webcasting and live streaming',
		'template' => 'templates/service.php',
		'order'    => 12,
		'image'    => 'webcast-camera.webp',
		'excerpt'  => "We're proud to offer competitive pricing for live streaming, backed by over 20 years of live performance and webcasting.",
		'meta'     => array(
			'sub'             => 'Any event, conference or concert.',
			'quote_service'   => 'webcasting',
			'secondary_label' => 'What we do',
			'secondary_href'  => '#what',
			'label'           => 'Webcasting',
			'nav_desc'        => 'Live streams for events, conferences and concerts',
			'summary'         => 'Competitive pricing for live streaming of any event, conference or concert.',
			'feature_title'   => 'Webcasting',
			'long'            => 'Competitive pricing for live streaming of any event, conference or concert, with in-person support, recording and remote participants.',
		),
	),
	'audio-installations'    => array(
		'title'    => 'Audio installations',
		'template' => 'templates/service.php',
		'order'    => 13,
		'image'    => 'foh-gala.webp',
		'card'     => 'team.webp',
		'excerpt'  => "Whether you need a full-scale paging and high-quality PA system or a small in-home speaker system, we'd be happy to work with you on it.",
		'meta'     => array(
			'sub'             => 'Installations of every scale.',
			'quote_service'   => 'installation',
			'secondary_label' => 'From small to large',
			'secondary_href'  => '#scale',
			'label'           => 'Audio installations',
			'nav_desc'        => 'Paging, PA and in-home speaker systems',
			'summary'         => 'Installs of every scale, from full paging and PA systems to a small in-home speaker setup.',
			'feature_title'   => 'Audio installations',
			'long'            => 'Installations of every scale, from full-scale paging and high-quality PA systems to a small in-home speaker system.',
		),
	),
	'audio-video-production' => array(
		'title'    => 'Audio and video production',
		'template' => 'templates/service.php',
		'order'    => 14,
		'image'    => 'camera-rig.webp',
		'excerpt'  => 'Whether you are looking for a solution for a concert, a conference or a sports event, 5by5 can cover your audio and video needs.',
		'meta'     => array(
			'sub'             => 'Concerts, conferences and sports events.',
			'quote_service'   => 'production',
			'secondary_label' => 'Request more info',
			'secondary_href'  => '/contact-us/',
			'label'           => 'Audio and video production',
			'nav_desc'        => 'Concerts, conferences and sports events',
			'summary'         => 'Sound and picture for a concert, a conference or a sports event.',
			'feature_title'   => 'Audio and video production',
			'long'            => "Whether it's a concert, a conference or a sports event, 5by5 can cover your audio and video needs.",
		),
	),
	'about'                  => array(
		'title'    => 'About 5by5',
		'template' => '',
		'order'    => 20,
		'image'    => 'team.webp',
		'excerpt'  => '5by5 is a Saskatoon, SK technology company that builds custom software, designs websites, runs live production, and facilitates conferences and conventions.',
		'meta'     => array(
			'sub'           => 'Software and live production, from Saskatoon.',
			'quote_service' => 'none',
		),
	),
	'contact-us'             => array(
		'title'    => 'Contact us',
		'template' => 'templates/contact.php',
		'order'    => 30,
		'image'    => '',
		'excerpt'  => "If you'd like any information at all, or just want to say hi, give us a call, send an email or use the form below. We'll get back to you as soon as we can. Thank you very much!",
		'meta'     => array(),
	),
	'request-a-quote'        => array(
		'title'    => 'Request a quote',
		'template' => 'templates/quote.php',
		'order'    => 40,
		'image'    => '',
		'excerpt'  => 'Tell us what the show is, when and where it happens, and what it needs. The more we know, the closer the first quote will be.',
		'meta'     => array(),
	),
);

/* Remove the default sample content. */
foreach ( array( 'hello-world' => 'post', 'sample-page' => 'page' ) as $fbl_slug => $fbl_type ) {
	$fbl_old = get_page_by_path( $fbl_slug, OBJECT, $fbl_type );
	if ( $fbl_old ) {
		wp_delete_post( $fbl_old->ID, true );
	}
}
$fbl_privacy = (int) get_option( 'wp_page_for_privacy_policy' );
if ( $fbl_privacy && 'draft' === get_post_status( $fbl_privacy ) ) {
	wp_delete_post( $fbl_privacy, true );
}

$fbl_ids = array();
foreach ( $fbl_pages as $fbl_slug => $fbl_page ) {
	$fbl_found = get_page_by_path( $fbl_slug );
	$fbl_data  = array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'post_title'     => $fbl_page['title'],
		'post_name'      => $fbl_slug,
		'menu_order'     => $fbl_page['order'],
		'post_excerpt'   => $fbl_page['excerpt'],
		'post_content'   => fbl_seed_content( $fbl_slug ),
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
	);
	if ( $fbl_found ) {
		$fbl_data['ID'] = $fbl_found->ID;
		$fbl_id         = wp_update_post( wp_slash( $fbl_data ) );
	} else {
		$fbl_id = wp_insert_post( wp_slash( $fbl_data ) );
	}
	update_post_meta( $fbl_id, '_wp_page_template', $fbl_page['template'] ? $fbl_page['template'] : 'default' );
	foreach ( $fbl_page['meta'] as $fbl_key => $fbl_value ) {
		update_post_meta( $fbl_id, '_fbl_' . $fbl_key, wp_slash( $fbl_value ) );
	}
	if ( $fbl_page['image'] && ! empty( $fbl_img[ $fbl_page['image'] ] ) ) {
		set_post_thumbnail( $fbl_id, $fbl_img[ $fbl_page['image'] ] );
	}
	if ( ! empty( $fbl_page['card'] ) && ! empty( $fbl_img[ $fbl_page['card'] ] ) ) {
		update_post_meta( $fbl_id, '_fbl_card', $fbl_img[ $fbl_page['card'] ] );
	}
	$fbl_ids[ $fbl_slug ] = $fbl_id;
}

update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $fbl_ids['home'] );

/* ---------- Menus ---------- */

/**
 * Create (or empty) a nav menu.
 *
 * @param string $name Menu name.
 * @return int
 */
function fbl_seed_menu( $name ) {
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
 * Add a menu item.
 *
 * @param int   $menu Menu ID.
 * @param array $args Item fields (page, url, title, parent, desc, classes).
 * @return int
 */
function fbl_seed_item( $menu, $args ) {
	$fields = array(
		'menu-item-status'      => 'publish',
		'menu-item-parent-id'   => isset( $args['parent'] ) ? $args['parent'] : 0,
		'menu-item-title'       => isset( $args['title'] ) ? $args['title'] : '',
		'menu-item-description' => isset( $args['desc'] ) ? $args['desc'] : '',
		'menu-item-classes'     => isset( $args['classes'] ) ? $args['classes'] : '',
	);
	if ( ! empty( $args['page'] ) ) {
		$fields['menu-item-object-id'] = $args['page'];
		$fields['menu-item-object']    = 'page';
		$fields['menu-item-type']      = 'post_type';
	} else {
		$fields['menu-item-url']  = $args['url'];
		$fields['menu-item-type'] = 'custom';
	}
	return (int) wp_update_nav_menu_item( $menu, 0, $fields );
}

$fbl_primary  = fbl_seed_menu( 'Main menu' );
$fbl_services = fbl_seed_item(
	$fbl_primary,
	array(
		'title' => 'Services',
		'url'   => '#',
	)
);
foreach ( array( '5by5-touring', 'webcasting', 'audio-installations', 'audio-video-production' ) as $fbl_slug ) {
	fbl_seed_item(
		$fbl_primary,
		array(
			'page'   => $fbl_ids[ $fbl_slug ],
			'parent' => $fbl_services,
			'title'  => $fbl_pages[ $fbl_slug ]['meta']['label'],
			'desc'   => $fbl_pages[ $fbl_slug ]['meta']['nav_desc'],
		)
	);
}
fbl_seed_item(
	$fbl_primary,
	array(
		'page'    => $fbl_ids['media-production'],
		'parent'  => $fbl_services,
		'title'   => 'All media production',
		'classes' => 'sub-all',
	)
);
fbl_seed_item(
	$fbl_primary,
	array(
		'page'  => $fbl_ids['about'],
		'title' => 'About',
	)
);
fbl_seed_item(
	$fbl_primary,
	array(
		'page'  => $fbl_ids['contact-us'],
		'title' => 'Contact',
	)
);
fbl_seed_item(
	$fbl_primary,
	array(
		'title' => 'IT and web services',
		'url'   => 'https://5by5.ca/',
	)
);

$fbl_footer = fbl_seed_menu( 'Footer site links' );
fbl_seed_item( $fbl_footer, array( 'page' => $fbl_ids['5by5-touring'], 'title' => 'Touring' ) );
fbl_seed_item( $fbl_footer, array( 'page' => $fbl_ids['media-production'], 'title' => 'Media production' ) );
fbl_seed_item( $fbl_footer, array( 'page' => $fbl_ids['about'], 'title' => 'About' ) );
fbl_seed_item( $fbl_footer, array( 'page' => $fbl_ids['request-a-quote'], 'title' => 'Request a quote' ) );
fbl_seed_item( $fbl_footer, array( 'url' => 'https://5by5.ca/', 'title' => 'IT and web services' ) );

set_theme_mod(
	'nav_menu_locations',
	array(
		'primary' => $fbl_primary,
		'footer'  => $fbl_footer,
	)
);

flush_rewrite_rules();

echo "5by5 Live seed complete.\n";
