<?php
/**
 * Template Name: Site map
 *
 * Every published page, nested by parent.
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
	?>
<div class="section">
	<div class="wrap">
		<nav class="sitemap" aria-label="<?php esc_attr_e( 'Site map', 'fivebyfive' ); ?>">
			<ul>
				<?php
				wp_list_pages(
					array(
						'title_li'    => '',
						'sort_column' => 'menu_order,post_title',
					)
				);
				?>
			</ul>
		</nav>
	</div>
</div>
	<?php
endwhile;

get_footer();
