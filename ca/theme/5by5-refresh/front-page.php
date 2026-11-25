<?php
/**
 * Home page.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

/* The "5" drawn on a five-by-five grid: 1 = lit cell. */
$fbf_five = '1111110000111100000111110';
?>
<section class="hero" aria-labelledby="hero-title">
	<div class="wrap hero__inner">
		<div class="hero__copy">
			<p class="hero__kicker"><?php esc_html_e( 'Saskatoon technology studio, since 2002', 'fivebyfive' ); ?></p>
			<h1 class="hero__title" id="hero-title"><?php esc_html_e( 'Web, Cloud and', 'fivebyfive' ); ?> <span class="hero__accent"><?php esc_html_e( 'IT Solutions', 'fivebyfive' ); ?></span></h1>
			<p class="hero__lede"><?php esc_html_e( 'We are a full-service IT company dedicated to providing technology solutions that help you grow your business.', 'fivebyfive' ); ?></p>
			<div class="hero__actions">
				<a class="btn btn--lime btn--lg" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">
					<?php esc_html_e( 'Let’s connect', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
				<a class="btn btn--ghost btn--lg" href="tel:<?php echo esc_attr( FBF_PHONE_TEL ); ?>">
					<?php echo fbf_icon( 'phone' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php echo esc_html( FBF_PHONE ); ?>
				</a>
			</div>
		</div>
		<div class="hero__grid" aria-hidden="true">
			<?php
			for ( $fbf_i = 0; $fbf_i < 25; $fbf_i++ ) {
				printf( '<span class="cell%1$s" style="--i:%2$d"></span>', '1' === $fbf_five[ $fbf_i ] ? ' is-on' : '', (int) $fbf_i );
			}
			?>
		</div>
	</div>
</section>
<?php
get_footer();
