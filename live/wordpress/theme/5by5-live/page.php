<?php
/**
 * Default page: hero, content sections, call to action. Used by About.
 *
 * @package FiveByFive_Live
 */

get_header();
while ( have_posts() ) :
	the_post();
	$fbl_parent = wp_get_post_parent_id( get_the_ID() );
	get_template_part( 'parts/page-hero', null, array( 'crumbs' => $fbl_parent ? array( get_the_title( $fbl_parent ) => get_permalink( $fbl_parent ) ) : array() ) );
	echo '<div class="entry">';
	the_content();
	echo '</div>';
	get_template_part( 'parts/cta' );
endwhile;
get_footer();
