<?php
/**
 * Inner page hero: featured image, breadcrumb, title, green subline, excerpt and actions.
 *
 * Page fields used: featured image, excerpt (lede), and meta
 * _fbl_sub (subline), _fbl_quote_service (preset for the quote form, or "none"),
 * _fbl_secondary_label / _fbl_secondary_href (second button).
 *
 * @package FiveByFive_Live
 *
 * @var array $args { crumbs: array label => url }
 */

$fbl_crumbs  = isset( $args['crumbs'] ) ? $args['crumbs'] : array();
$fbl_sub     = fbl_meta( 'sub' );
$fbl_service = fbl_meta( 'quote_service' );
$fbl_second  = fbl_meta( 'secondary_label' );
$fbl_href    = fbl_meta( 'secondary_href' );
?>
<section class="page-hero" aria-labelledby="page-h">
	<?php
	echo fbl_image( // phpcs:ignore WordPress.Security.EscapeOutput
		(int) get_post_thumbnail_id(),
		'page-hero-media',
		fbl_hero_sizes(),
		array( 'eager' => true )
	);
	?>
	<div class="page-hero-copy wrap">
		<?php fbl_crumbs( $fbl_crumbs ); ?>
		<h1 id="page-h" class="page-h"><?php the_title(); ?></h1>
		<?php if ( $fbl_sub ) : ?>
			<p class="page-sub"><?php echo esc_html( $fbl_sub ); ?></p>
		<?php endif; ?>
		<?php if ( has_excerpt() ) : ?>
			<p class="lede"><?php echo esc_html( get_the_excerpt() ); ?></p>
		<?php endif; ?>
		<?php if ( 'none' !== $fbl_service || $fbl_second ) : ?>
			<div class="hero-actions">
				<?php if ( 'none' !== $fbl_service ) : ?>
					<a class="btn btn-signal btn-lg" href="<?php echo esc_url( fbl_quote_url( $fbl_service ) ); ?>"><?php esc_html_e( 'Request a quote', 'fivebyfive-live' ); ?></a>
				<?php endif; ?>
				<?php if ( $fbl_second && $fbl_href ) : ?>
					<a class="btn btn-ghost btn-lg" href="<?php echo esc_url( $fbl_href ); ?>"><?php echo esc_html( $fbl_second ); ?></a>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</section>
