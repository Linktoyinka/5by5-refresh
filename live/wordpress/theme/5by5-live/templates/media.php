<?php
/**
 * Template Name: Media production overview
 *
 * Hero, then one alternating row per service page (featured image, _fbl_label, _fbl_long).
 *
 * @package FiveByFive_Live
 */

get_header();
while ( have_posts() ) :
	the_post();
	get_template_part( 'parts/page-hero' );
	$fbl_services = fbl_service_pages();
	?>
	<section class="block" aria-label="<?php esc_attr_e( 'Services', 'fivebyfive-live' ); ?>">
		<div class="wrap">
			<ol class="feature-rows">
				<?php foreach ( $fbl_services as $fbl_i => $fbl_p ) : ?>
					<li class="feature">
						<?php echo fbl_image( fbl_card_image( $fbl_p->ID ), 'feature-media', '(max-width: 61.99em) 100vw, 58vw', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<div>
							<p class="feature-num" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $fbl_i + 1 ) ); ?></p>
							<h2><?php echo esc_html( fbl_meta( 'feature_title', $fbl_p->ID, get_the_title( $fbl_p ) ) ); ?></h2>
							<p><?php echo esc_html( fbl_meta( 'long', $fbl_p->ID, fbl_meta( 'summary', $fbl_p->ID ) ) ); ?></p>
							<a class="link-arrow" href="<?php echo esc_url( get_permalink( $fbl_p ) ); ?>"><?php echo esc_html( sprintf( /* translators: %s: service name */ __( 'More on %s', 'fivebyfive-live' ), strtolower( fbl_meta( 'label', $fbl_p->ID, get_the_title( $fbl_p ) ) ) ) ); ?><?php fbl_the_icon( 'arrow' ); ?></a>
						</div>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
	</section>
	<?php
	the_content();
	get_template_part( 'parts/cta' );
endwhile;
get_footer();
