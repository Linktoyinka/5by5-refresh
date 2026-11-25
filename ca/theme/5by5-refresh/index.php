<?php
/**
 * Fallback template: search results and any post listing.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

if ( is_search() ) {
	/* translators: %s: search query. */
	$fbf_title = sprintf( __( 'Search results for “%s”', 'fivebyfive' ), get_search_query() );
} else {
	$fbf_title = wp_strip_all_tags( get_the_archive_title() );
}
get_template_part(
	'template-parts/page-hero',
	null,
	array(
		'title'  => $fbf_title,
		'intro'  => '',
		'crumbs' => array(),
	)
);
?>
<div class="section">
	<div class="wrap results">
		<?php if ( have_posts() ) : ?>
			<ol class="results__list" role="list">
			<?php
			while ( have_posts() ) :
				the_post();
				?>
				<li class="results__item">
					<h2 class="results__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
					<p><?php echo esc_html( wp_trim_words( get_the_excerpt(), 28 ) ); ?></p>
				</li>
			<?php endwhile; ?>
			</ol>
			<?php the_posts_pagination(); ?>
		<?php else : ?>
			<p class="lede"><?php esc_html_e( 'Nothing matched that search. Try another word, or browse the solutions below.', 'fivebyfive' ); ?></p>
			<?php get_search_form(); ?>
		<?php endif; ?>
	</div>
</div>
<?php
get_footer();
