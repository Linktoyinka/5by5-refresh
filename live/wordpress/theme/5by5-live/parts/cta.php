<?php
/**
 * Closing call to action (green band).
 *
 * @package FiveByFive_Live
 */

$fbl_c = fbl_contact();
?>
<section class="cta" aria-labelledby="cta-h">
	<div class="wrap cta-inner">
		<h2 id="cta-h" class="cta-h"><?php esc_html_e( 'Got a date and a venue?', 'fivebyfive-live' ); ?> <span><?php esc_html_e( "Let's talk sound.", 'fivebyfive-live' ); ?></span></h2>
		<div class="cta-side">
			<p><?php esc_html_e( "Tell us about the show, the room and what it needs. We'll come back with a plan and a price.", 'fivebyfive-live' ); ?></p>
			<div class="cta-actions">
				<a class="btn btn-signal btn-lg" href="<?php echo esc_url( fbl_quote_url() ); ?>"><?php esc_html_e( 'Request a quote', 'fivebyfive-live' ); ?></a>
				<a class="cta-phone" href="tel:<?php echo esc_attr( $fbl_c['phone_tel'] ); ?>"><?php esc_html_e( 'or call', 'fivebyfive-live' ); ?> <strong><?php echo esc_html( $fbl_c['phone'] ); ?></strong></a>
			</div>
		</div>
	</div>
</section>
