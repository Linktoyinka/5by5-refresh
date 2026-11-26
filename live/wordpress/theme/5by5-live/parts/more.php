<?php
/**
 * "More from the crew": the other service pages.
 *
 * Uses each service page's _fbl_label (short name) and _fbl_nav_desc (one line).
 *
 * @package FiveByFive_Live
 */

$fbl_current = get_queried_object_id();
$fbl_pages   = array_filter(
	fbl_service_pages(),
	function ( $p ) use ( $fbl_current ) {
		return (int) $p->ID !== (int) $fbl_current;
	}
);
if ( ! $fbl_pages ) {
	return;
}
?>
<section class="more" aria-labelledby="more-h">
	<div class="wrap">
		<h2 id="more-h" class="more-h"><?php esc_html_e( 'More from the crew', 'fivebyfive-live' ); ?></h2>
		<ul class="more-list">
			<?php foreach ( $fbl_pages as $fbl_p ) : ?>
				<li><a href="<?php echo esc_url( get_permalink( $fbl_p ) ); ?>"><span><strong><?php echo esc_html( fbl_meta( 'label', $fbl_p->ID, get_the_title( $fbl_p ) ) ); ?></strong><span><?php echo esc_html( fbl_meta( 'nav_desc', $fbl_p->ID ) ); ?></span></span><?php fbl_the_icon( 'arrow-lg' ); ?></a></li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
