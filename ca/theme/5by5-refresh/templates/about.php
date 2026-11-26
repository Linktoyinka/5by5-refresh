<?php
/**
 * Template Name: About
 *
 * About 5by5: the story and the name (page content), a client voice and
 * the client logo wall.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

/* The College of Dental Surgeons quote speaks to working with a local Saskatoon team. */
$fbf_quote = null;
foreach ( fbf_data( 'testimonials' ) as $fbf_row ) {
	if ( false !== strpos( $fbf_row['role'], 'Dental Surgeons' ) ) {
		$fbf_quote = $fbf_row;
	}
}

while ( have_posts() ) :
	the_post();
	get_template_part( 'template-parts/page-hero' );
	?>
<div class="section about">
	<div class="wrap entry">
		<?php the_content(); ?>
	</div>
</div>

	<?php if ( $fbf_quote ) : ?>
<section class="section section--ink about-voice" aria-labelledby="voice-title">
	<div class="wrap about-voice__inner">
		<h2 class="about-voice__title" id="voice-title"><?php esc_html_e( 'Local, and in it for the long run', 'fivebyfive' ); ?></h2>
		<?php
		get_template_part(
			'template-parts/testimonial',
			null,
			array(
				'row'   => $fbf_quote,
				'class' => 'quote--lead quote--dark',
			)
		);
		?>
	</div>
</section>
	<?php endif; ?>

	<?php get_template_part( 'template-parts/clients' ); ?>
	<?php
endwhile;

get_footer();
