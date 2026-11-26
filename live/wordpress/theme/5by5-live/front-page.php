<?php
/**
 * Home page.
 *
 * Page fields: featured image (hero), excerpt (hero lede), meta _fbl_kicker,
 * _fbl_h1 (HTML allowed: <em>), _fbl_rundown (comma list), _fbl_services_h,
 * _fbl_services_text. Services come from the Service pages; the credits, quote
 * and about band are the page content.
 *
 * @package FiveByFive_Live
 */

get_header();
while ( have_posts() ) :
	the_post();
	$fbl_h1      = fbl_meta( 'h1', null, get_the_title() );
	$fbl_rundown = array_filter( array_map( 'trim', explode( ',', fbl_meta( 'rundown' ) ) ) );
	$fbl_media   = get_page_by_path( 'media-production' );
	?>
	<section class="hero" aria-labelledby="hero-h">
		<?php echo fbl_image( (int) get_post_thumbnail_id(), 'hero-media', fbl_hero_sizes(), array( 'eager' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<div class="wrap hero-copy">
			<?php if ( fbl_meta( 'kicker' ) ) : ?>
				<p class="hero-kicker"><?php echo fbl_meter(); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php echo esc_html( fbl_meta( 'kicker' ) ); ?></p>
			<?php endif; ?>
			<h1 id="hero-h" class="hero-h"><?php echo wp_kses( $fbl_h1, array( 'em' => array() ) ); ?></h1>
			<?php if ( has_excerpt() ) : ?>
				<p class="hero-lede"><?php echo esc_html( get_the_excerpt() ); ?></p>
			<?php endif; ?>
			<div class="hero-actions">
				<a class="btn btn-signal btn-lg" href="<?php echo esc_url( fbl_quote_url() ); ?>"><?php esc_html_e( 'Request a quote', 'fivebyfive-live' ); ?></a>
				<a class="btn btn-ghost btn-lg" href="#services"><?php esc_html_e( 'See what we run', 'fivebyfive-live' ); ?></a>
			</div>
		</div>
	</section>

	<?php if ( $fbl_rundown ) : ?>
		<section class="rundown" aria-label="<?php esc_attr_e( 'Where we work', 'fivebyfive-live' ); ?>">
			<div class="wrap rundown-inner">
				<?php foreach ( $fbl_rundown as $fbl_word ) : ?>
					<p><?php echo esc_html( $fbl_word ); ?></p>
				<?php endforeach; ?>
			</div>
		</section>
	<?php endif; ?>

	<section class="services" id="services" aria-labelledby="services-h">
		<div class="wrap services-grid">
			<div class="services-intro">
				<h2 id="services-h" class="h2"><?php echo wp_kses( fbl_meta( 'services_h', null, __( 'What we run', 'fivebyfive-live' ) ), array( 'br' => array() ) ); ?></h2>
				<p><?php echo esc_html( fbl_meta( 'services_text' ) ); ?></p>
				<?php if ( $fbl_media ) : ?>
					<a class="link-arrow" href="<?php echo esc_url( get_permalink( $fbl_media ) ); ?>"><?php esc_html_e( 'All media production', 'fivebyfive-live' ); ?><?php fbl_the_icon( 'arrow' ); ?></a>
				<?php endif; ?>
			</div>
			<ol class="channels">
				<?php foreach ( fbl_service_pages() as $fbl_i => $fbl_p ) : ?>
					<li class="channel">
						<a href="<?php echo esc_url( get_permalink( $fbl_p ) ); ?>">
							<span class="ch-num" aria-hidden="true"><?php echo esc_html( sprintf( '%02d', $fbl_i + 1 ) ); ?></span>
							<span class="ch-body">
								<span class="ch-title"><?php echo esc_html( fbl_meta( 'label', $fbl_p->ID, get_the_title( $fbl_p ) ) ); ?></span>
								<span class="ch-text"><?php echo esc_html( fbl_meta( 'summary', $fbl_p->ID ) ); ?></span>
							</span>
							<?php
							$fbl_thumb = fbl_card_image( $fbl_p->ID );
							if ( $fbl_thumb ) {
								echo '<span class="ch-thumb">' . wp_get_attachment_image( // phpcs:ignore WordPress.Security.EscapeOutput
									$fbl_thumb,
									'medium',
									false,
									array(
										'alt'      => '',
										'loading'  => 'lazy',
										'decoding' => 'async',
										'sizes'    => '(min-width: 62em) 176px, 132px',
									)
								) . '</span>';
							}
							?>
						</a>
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
