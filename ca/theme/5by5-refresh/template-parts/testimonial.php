<?php
/**
 * One testimonial as a figure. Args: row (array), class (string).
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_row   = $args['row'];
$fbf_class = isset( $args['class'] ) ? $args['class'] : '';
?>
<figure class="quote <?php echo esc_attr( $fbf_class ); ?>">
	<blockquote class="quote__text"><p><?php echo esc_html( $fbf_row['quote'] ); ?></p></blockquote>
	<figcaption class="quote__by">
		<?php if ( ! empty( $fbf_row['name'] ) ) : ?>
			<span class="quote__name"><?php echo esc_html( $fbf_row['name'] ); ?></span>
			<span class="quote__role"><?php echo esc_html( $fbf_row['role'] ); ?></span>
		<?php else : ?>
			<span class="quote__name"><?php echo esc_html( $fbf_row['role'] ); ?></span>
		<?php endif; ?>
	</figcaption>
</figure>
