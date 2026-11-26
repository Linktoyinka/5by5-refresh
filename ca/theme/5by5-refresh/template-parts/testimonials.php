<?php
/**
 * A set of testimonials, laid out by how many there are:
 * one is a full-width featured quote; two sit side by side; three or more
 * lead with a featured quote and follow with an even grid of the rest.
 *
 * Args:
 *   quotes   (array)  Testimonial rows, featured first.
 *   title    (string) Optional heading (h2).
 *   title_id (string) Id for the heading, for aria-labelledby.
 *   more     (bool)   On small screens show two supporting quotes and a "Show more" button.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_quotes = array_values( $args['quotes'] );
$fbf_count  = count( $fbf_quotes );
if ( ! $fbf_count ) {
	return;
}
$fbf_title  = isset( $args['title'] ) ? $args['title'] : '';
$fbf_tid    = isset( $args['title_id'] ) ? $args['title_id'] : '';
$fbf_more   = ! empty( $args['more'] );
$fbf_list   = wp_unique_id( 'quotes-' );
$fbf_layout = 1 === $fbf_count ? 'single' : ( 2 === $fbf_count ? 'pair' : 'feature' );
$fbf_lead   = 'pair' === $fbf_layout ? array() : array( $fbf_quotes[0] );
$fbf_rest   = 'pair' === $fbf_layout ? $fbf_quotes : array_slice( $fbf_quotes, 1 );
$fbf_hidden = $fbf_more ? max( 0, count( $fbf_rest ) - 2 ) : 0;
?>
<div class="voices voices--<?php echo esc_attr( $fbf_layout ); ?>">
	<?php if ( $fbf_title ) : ?>
	<h2 class="voices__title"<?php echo $fbf_tid ? ' id="' . esc_attr( $fbf_tid ) . '"' : ''; ?>><?php echo esc_html( $fbf_title ); ?></h2>
	<?php endif; ?>

	<?php foreach ( $fbf_lead as $fbf_row ) : ?>
	<div class="voices__feature" data-reveal>
		<?php
		get_template_part(
			'template-parts/testimonial',
			null,
			array(
				'row'  => $fbf_row,
				'size' => 'feature',
			)
		);
		?>
	</div>
	<?php endforeach; ?>

	<?php if ( $fbf_rest ) : ?>
	<div class="voices__grid voices__grid--<?php echo (int) min( 3, count( $fbf_rest ) ); ?>" id="<?php echo esc_attr( $fbf_list ); ?>">
		<?php foreach ( $fbf_rest as $fbf_i => $fbf_row ) : ?>
		<div class="voices__item<?php echo $fbf_hidden && $fbf_i >= 2 ? ' is-extra' : ''; ?>">
			<?php
			get_template_part(
				'template-parts/testimonial',
				null,
				array(
					'row'  => $fbf_row,
					'size' => 'pair' === $fbf_layout ? 'feature' : 'support',
				)
			);
			?>
		</div>
		<?php endforeach; ?>
	</div>
		<?php
		if ( $fbf_hidden ) :
			/* translators: %d: number of testimonials. */
			$fbf_label = sprintf( _n( 'Show %d more testimonial', 'Show %d more testimonials', $fbf_hidden, 'fivebyfive' ), $fbf_hidden );
			?>
	<button class="btn btn--outline voices__toggle" type="button" aria-expanded="false" aria-controls="<?php echo esc_attr( $fbf_list ); ?>" data-more-btn data-more-label="<?php echo esc_attr( $fbf_label ); ?>" data-less-label="<?php esc_attr_e( 'Show fewer testimonials', 'fivebyfive' ); ?>"><?php echo esc_html( $fbf_label ); ?></button>
		<?php endif; ?>
	<?php endif; ?>
</div>
