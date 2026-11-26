<?php
/**
 * One testimonial. Args: row (array), size ("feature" or "card").
 *
 * The quote is the hero, set in the display face with a lime opening mark.
 * The attribution block shows the client's logo when it is in the client
 * logo wall, then the name, role and organisation.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_row  = $args['row'];
$fbf_size = isset( $args['size'] ) ? $args['size'] : 'support';
$fbf_org  = isset( $fbf_row['org'] ) ? $fbf_row['org'] : '';
$fbf_role = isset( $fbf_row['role'] ) ? $fbf_row['role'] : '';
$fbf_name = isset( $fbf_row['name'] ) ? $fbf_row['name'] : '';
$fbf_logo = isset( $fbf_row['logo'] ) ? $fbf_row['logo'] : '';
$fbf_long = strlen( $fbf_row['quote'] ) > 420 ? ' is-long' : '';

/* Who said it: name in bold; role and organisation underneath. */
$fbf_meta = implode( ', ', array_filter( array( $fbf_role, $fbf_org ) ) );
if ( '' === $fbf_name ) {
	$fbf_name = $fbf_org ? $fbf_org : $fbf_role;
	$fbf_meta = $fbf_org && $fbf_role ? $fbf_role : '';
}
?>
<figure class="quote quote--<?php echo esc_attr( $fbf_size . $fbf_long ); ?>">
	<span class="quote__mark" aria-hidden="true">&ldquo;</span>
	<blockquote class="quote__text"><p><?php echo esc_html( $fbf_row['quote'] ); ?></p></blockquote>
	<?php if ( 'card' === $fbf_size ) : ?>
	<button class="quote__more is-pending" type="button" tabindex="-1" aria-hidden="true" data-quote-open>
		<?php esc_html_e( 'Read more', 'fivebyfive' ); ?>
		<span class="screen-reader-text"><?php /* translators: %s: person or organisation. */ echo esc_html( sprintf( __( 'from %s', 'fivebyfive' ), $fbf_name ) ); ?></span>
	</button>
	<?php endif; ?>
	<figcaption class="quote__by">
		<?php if ( $fbf_logo ) : ?>
		<img class="quote__logo" src="<?php echo esc_url( fbf_asset( 'img/clients/' . $fbf_logo ) ); ?>" width="200" height="150" alt="" loading="lazy" decoding="async">
		<?php endif; ?>
		<span class="quote__who">
			<span class="quote__name"><?php echo esc_html( $fbf_name ); ?></span>
			<?php if ( $fbf_meta ) : ?>
			<span class="quote__role"><?php echo esc_html( $fbf_meta ); ?></span>
			<?php endif; ?>
		</span>
	</figcaption>
</figure>
