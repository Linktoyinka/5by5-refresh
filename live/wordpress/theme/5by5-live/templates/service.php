<?php
/**
 * Template Name: Service
 *
 * A service page: hero, content sections, the other services, call to action.
 * Page fields: featured image, excerpt, _fbl_sub, _fbl_quote_service,
 * _fbl_secondary_label/_href, _fbl_label, _fbl_nav_desc, _fbl_summary, _fbl_long.
 *
 * @package FiveByFive_Live
 */

get_header();
while ( have_posts() ) :
	the_post();
	$fbl_media = get_page_by_path( 'media-production' );
	get_template_part( 'parts/page-hero', null, array( 'crumbs' => $fbl_media ? array( get_the_title( $fbl_media ) => get_permalink( $fbl_media ) ) : array() ) );
	echo '<div class="entry">';
	the_content();
	echo '</div>';
	get_template_part( 'parts/more' );
	get_template_part( 'parts/cta' );
endwhile;
get_footer();
