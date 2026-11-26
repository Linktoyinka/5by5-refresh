<?php
/**
 * A set of testimonials, laid out by how many there are:
 *   1    a full-width featured quote;
 *   2-3  equal-height cards side by side;
 *   4+   a scroll-snap slider (3 / 2 / 1 cards visible), with buttons, a
 *        counter and arrow keys. Without JavaScript it is a swipeable row.
 *
 * Args:
 *   quotes   (array)  Testimonial rows, most important first.
 *   title    (string) Optional heading (h2).
 *   title_id (string) Id for the heading.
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
$fbf_layout = 1 === $fbf_count ? 'single' : ( $fbf_count <= 3 ? 'cards' : 'slider' );
$fbf_track  = wp_unique_id( 'qtrack-' );
?>
<?php if ( 'slider' === $fbf_layout ) : ?>
<div class="voices voices--slider" role="region" aria-roledescription="carousel" aria-label="<?php esc_attr_e( 'Client testimonials', 'fivebyfive' ); ?>" data-qslider>
<?php else : ?>
<div class="voices voices--<?php echo esc_attr( $fbf_layout ); ?>">
<?php endif; ?>
	<?php if ( $fbf_title || 'slider' === $fbf_layout ) : ?>
	<div class="voices__head">
		<?php if ( $fbf_title ) : ?>
		<h2 class="voices__title"<?php echo $fbf_tid ? ' id="' . esc_attr( $fbf_tid ) . '"' : ''; ?>><?php echo esc_html( $fbf_title ); ?></h2>
		<?php endif; ?>
		<?php if ( 'slider' === $fbf_layout ) : ?>
		<div class="qslider__controls is-pending" data-qslider-controls>
			<p class="qslider__count" aria-live="polite" data-qslider-count><?php echo esc_html( '1 / ' . $fbf_count ); ?></p>
			<button class="qslider__btn" type="button" aria-controls="<?php echo esc_attr( $fbf_track ); ?>" data-qslider-prev>
				<?php echo fbf_icon( 'arrow', 'is-flipped' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<span class="screen-reader-text"><?php esc_html_e( 'Previous testimonial', 'fivebyfive' ); ?></span>
			</button>
			<button class="qslider__btn" type="button" aria-controls="<?php echo esc_attr( $fbf_track ); ?>" data-qslider-next>
				<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<span class="screen-reader-text"><?php esc_html_e( 'Next testimonial', 'fivebyfive' ); ?></span>
			</button>
		</div>
		<?php endif; ?>
	</div>
	<?php endif; ?>

	<?php if ( 'single' === $fbf_layout ) : ?>
	<div class="voices__feature" data-reveal>
		<?php
		get_template_part(
			'template-parts/testimonial',
			null,
			array(
				'row'  => $fbf_quotes[0],
				'size' => 'feature',
			)
		);
		?>
	</div>
	<?php elseif ( 'cards' === $fbf_layout ) : ?>
	<ul class="voices__cards voices__cards--<?php echo (int) $fbf_count; ?>" role="list">
		<?php foreach ( $fbf_quotes as $fbf_row ) : ?>
		<li class="voices__card">
			<?php
			get_template_part(
				'template-parts/testimonial',
				null,
				array(
					'row'  => $fbf_row,
					'size' => 'card',
				)
			);
			?>
		</li>
		<?php endforeach; ?>
	</ul>
	<?php else : ?>
	<div class="qslider">
		<div class="qslider__track" id="<?php echo esc_attr( $fbf_track ); ?>" role="group" tabindex="0" aria-label="<?php esc_attr_e( 'Slides. Scroll sideways or use the arrow keys.', 'fivebyfive' ); ?>" data-qslider-track>
			<?php foreach ( $fbf_quotes as $fbf_i => $fbf_row ) : ?>
			<div class="voices__card qslider__slide" role="group" aria-roledescription="slide" aria-label="<?php echo esc_attr( sprintf( /* translators: 1: slide number, 2: total. */ __( '%1$d of %2$d', 'fivebyfive' ), $fbf_i + 1, $fbf_count ) ); ?>">
				<?php
				get_template_part(
					'template-parts/testimonial',
					null,
					array(
						'row'  => $fbf_row,
						'size' => 'card',
					)
				);
				?>
			</div>
			<?php endforeach; ?>
		</div>
	</div>
	<?php endif; ?>
</div>
