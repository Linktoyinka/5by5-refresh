<?php
/**
 * Site footer.
 *
 * @package FiveByFive_Live
 */

$fbl_c = fbl_contact();
?>
</main>
<footer class="site-footer">
	<div class="wrap footer-grid">
		<div class="footer-brand">
			<img src="<?php echo esc_url( FBL_URI . '/assets/img/logo-5by5-live-white-196.webp' ); ?>" width="98" height="50" alt="<?php esc_attr_e( '5by5 Live', 'fivebyfive-live' ); ?>" loading="lazy">
			<p><?php esc_html_e( 'Live production by 5by5, a Saskatoon technology company since 2002. Legal name: Objectified Software Inc.', 'fivebyfive-live' ); ?></p>
		</div>
		<div class="footer-col">
			<h2 class="footer-h"><?php esc_html_e( 'Shop', 'fivebyfive-live' ); ?></h2>
			<address><?php echo esc_html( $fbl_c['street'] ); ?><br><?php echo esc_html( $fbl_c['city'] ); ?></address>
		</div>
		<div class="footer-col">
			<h2 class="footer-h"><?php esc_html_e( 'Talk to us', 'fivebyfive-live' ); ?></h2>
			<ul class="footer-links">
				<li><a href="tel:<?php echo esc_attr( $fbl_c['phone_tel'] ); ?>"><?php echo esc_html( $fbl_c['phone'] ); ?></a></li>
				<li><a href="tel:<?php echo esc_attr( $fbl_c['phone2_tel'] ); ?>"><?php echo esc_html( $fbl_c['phone2'] ); ?></a></li>
				<li><a href="mailto:<?php echo esc_attr( $fbl_c['email'] ); ?>"><?php echo esc_html( $fbl_c['email'] ); ?></a></li>
			</ul>
		</div>
		<nav class="footer-col" aria-label="<?php esc_attr_e( 'Footer', 'fivebyfive-live' ); ?>">
			<h2 class="footer-h"><?php esc_html_e( 'Site', 'fivebyfive-live' ); ?></h2>
			<?php fbl_footer_menu(); ?>
		</nav>
		<div class="footer-col">
			<h2 class="footer-h"><?php esc_html_e( 'Follow', 'fivebyfive-live' ); ?></h2>
			<ul class="social">
				<li><a href="<?php echo esc_url( $fbl_c['facebook'] ); ?>" aria-label="<?php esc_attr_e( '5by5 Live on Facebook', 'fivebyfive-live' ); ?>"><?php fbl_the_icon( 'facebook' ); ?></a></li>
				<li><a href="<?php echo esc_url( $fbl_c['instagram'] ); ?>" aria-label="<?php esc_attr_e( '5by5 Live on Instagram', 'fivebyfive-live' ); ?>"><?php fbl_the_icon( 'instagram' ); ?></a></li>
			</ul>
		</div>
	</div>
	<div class="wrap footer-base">
		<p><?php esc_html_e( 'Concept refresh by Abdullahi Afolabi. Not affiliated with 5by5.', 'fivebyfive-live' ); ?></p>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
