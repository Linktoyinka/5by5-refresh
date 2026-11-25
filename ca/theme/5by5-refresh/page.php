<?php
/**
 * Default page: hero plus the page's block content.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
while ( have_posts() ) :
	the_post();
	get_template_part( 'template-parts/page-hero' );
	if ( '' !== trim( get_the_content() ) ) :
		?>
	<div class="section">
		<div class="wrap prose">
			<?php the_content(); ?>
		</div>
	</div>
		<?php
	endif;
endwhile;
get_footer();
