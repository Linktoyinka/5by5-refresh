<?php
/**
 * Site footer: project call to action, contact details and legal line.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_show_cta = apply_filters( 'fbf_show_footer_cta', ! is_page( 'contact' ) && ! is_404() );
?>
</main>

<footer class="site-footer">
	<?php if ( $fbf_show_cta ) : ?>
	<section class="cta-band" aria-labelledby="cta-band-title">
		<div class="wrap cta-band__inner">
			<div class="cta-band__copy">
				<p class="cta-band__kicker"><?php esc_html_e( 'Have a project?', 'fivebyfive' ); ?></p>
				<h2 class="cta-band__title" id="cta-band-title"><?php esc_html_e( 'Book a call and get started.', 'fivebyfive' ); ?></h2>
				<p class="cta-band__text"><?php esc_html_e( 'We’ll provide you with the expert business advice and personalized IT solutions that will help you reach your goals.', 'fivebyfive' ); ?></p>
			</div>
			<div class="cta-band__actions">
				<a class="btn btn--lime btn--lg" href="<?php echo esc_url( FBF_BOOKING_URL ); ?>">
					<?php esc_html_e( 'Book a call', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
				<a class="cta-band__phone" href="tel:<?php echo esc_attr( FBF_PHONE_TEL ); ?>">
					<?php echo fbf_icon( 'phone' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<span><?php echo esc_html( sprintf( /* translators: %s: phone number */ __( 'Or call %s', 'fivebyfive' ), FBF_PHONE ) ); ?></span>
				</a>
			</div>
		</div>
	</section>
	<?php endif; ?>

	<div class="wrap footer-main">
		<div class="footer-brand">
			<a class="brand brand--footer" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( '5by5 home', 'fivebyfive' ); ?>">
				<?php echo fbf_logo( 'white', false ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
			<p class="footer-brand__line"><?php esc_html_e( 'Web, Cloud and IT Solutions.', 'fivebyfive' ); ?><br><?php esc_html_e( 'Built in Saskatoon since 2002.', 'fivebyfive' ); ?></p>
			<ul class="social" role="list">
				<li><a href="https://www.facebook.com/5by5.live"><?php echo fbf_icon( 'facebook' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span>Facebook</span></a></li>
				<li><a href="https://www.instagram.com/5by5.live/"><?php echo fbf_icon( 'instagram' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span>Instagram</span></a></li>
			</ul>
		</div>

		<nav class="footer-col" aria-labelledby="footer-solutions-title">
			<h2 class="footer-col__title" id="footer-solutions-title"><?php esc_html_e( 'Solutions', 'fivebyfive' ); ?></h2>
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'solutions',
					'container'      => false,
					'menu_class'     => 'footer-links',
					'fallback_cb'    => false,
					'depth'          => 1,
				)
			);
			?>
		</nav>

		<div class="footer-col">
			<h2 class="footer-col__title"><?php esc_html_e( 'Get in touch', 'fivebyfive' ); ?></h2>
			<ul class="footer-contact" role="list">
				<li><a href="tel:<?php echo esc_attr( FBF_PHONE_TEL ); ?>"><?php echo fbf_icon( 'phone' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo esc_html( FBF_PHONE ); ?></span></a></li>
				<li><a href="mailto:<?php echo esc_attr( FBF_EMAIL ); ?>"><?php echo fbf_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo esc_html( FBF_EMAIL ); ?></span></a></li>
				<li><a href="<?php echo esc_url( FBF_BOOKING_URL ); ?>"><?php echo fbf_icon( 'calendar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Booking calendar', 'fivebyfive' ); ?></span></a></li>
				<li><?php echo fbf_icon( 'pin' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><address><?php echo esc_html( FBF_ADDRESS ); ?></address></li>
			</ul>
		</div>
	</div>

	<div class="wrap footer-base">
		<p class="footer-base__copy">&copy; <?php echo esc_html( wp_date( 'Y' ) ); ?> 5by5. <?php esc_html_e( 'All Rights Reserved.', 'fivebyfive' ); ?></p>
		<nav aria-label="<?php esc_attr_e( 'Legal', 'fivebyfive' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'legal',
					'container'      => false,
					'menu_class'     => 'footer-legal',
					'fallback_cb'    => false,
					'depth'          => 1,
				)
			);
			?>
		</nav>
		<p class="footer-base__credit"><?php esc_html_e( 'Concept refresh by Abdullahi Afolabi. Not affiliated with 5by5.', 'fivebyfive' ); ?></p>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
