<?php
/**
 * Client logo wall, from the seeded client list.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_clients = fbf_data( 'clients' );
?>
<?php if ( $fbf_clients ) : ?>
<section class="section section--white clients" aria-labelledby="clients-title">
	<div class="wrap">
		<div class="section-head section-head--split" data-reveal>
			<h2 class="section-head__title" id="clients-title"><?php esc_html_e( 'Our clients', 'fivebyfive' ); ?></h2>
			<p class="section-head__text"><?php esc_html_e( 'Our team has had the pleasure of partnering with many great organizations across a broad range of industries. We value and appreciate each and every client we work with.', 'fivebyfive' ); ?></p>
		</div>
		<ul class="logo-wall" role="list">
			<?php foreach ( $fbf_clients as $fbf_client ) : ?>
			<li><img src="<?php echo esc_url( fbf_asset( 'img/clients/' . $fbf_client['file'] ) ); ?>" width="200" height="150" alt="<?php echo esc_attr( $fbf_client['name'] ); ?>" loading="lazy" decoding="async"></li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
<?php endif; ?>
