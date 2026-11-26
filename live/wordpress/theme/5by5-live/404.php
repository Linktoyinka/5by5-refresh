<?php
/**
 * Not found.
 *
 * @package FiveByFive_Live
 */

get_header();
?>
<section class="nf" aria-labelledby="page-h">
	<div class="wrap nf-inner">
		<div class="nf-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
		<p class="nf-code"><?php esc_html_e( 'Signal report: one by one', 'fivebyfive-live' ); ?></p>
		<h1 id="page-h" class="page-h"><?php esc_html_e( "We can't hear that page.", 'fivebyfive-live' ); ?></h1>
		<p class="lede"><?php esc_html_e( "The link may be old or mistyped. On the radio, one by one is the weakest signal report there is. Let's get you back to five by five.", 'fivebyfive-live' ); ?></p>
		<div class="hero-actions">
			<a class="btn btn-signal btn-lg" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Go to the home page', 'fivebyfive-live' ); ?></a>
			<a class="btn btn-ghost btn-lg" href="<?php echo esc_url( fbl_page_url( 'media-production' ) ); ?>"><?php esc_html_e( 'See our services', 'fivebyfive-live' ); ?></a>
		</div>
		<ul class="nf-links">
			<li><a href="<?php echo esc_url( fbl_page_url( '5by5-touring' ) ); ?>"><?php esc_html_e( 'Touring', 'fivebyfive-live' ); ?></a></li>
			<li><a href="<?php echo esc_url( fbl_page_url( 'webcasting' ) ); ?>"><?php esc_html_e( 'Webcasting', 'fivebyfive-live' ); ?></a></li>
			<li><a href="<?php echo esc_url( fbl_quote_url() ); ?>"><?php esc_html_e( 'Request a quote', 'fivebyfive-live' ); ?></a></li>
			<li><a href="<?php echo esc_url( fbl_page_url( 'contact-us' ) ); ?>"><?php esc_html_e( 'Contact', 'fivebyfive-live' ); ?></a></li>
		</ul>
	</div>
</section>
<?php
get_footer();
