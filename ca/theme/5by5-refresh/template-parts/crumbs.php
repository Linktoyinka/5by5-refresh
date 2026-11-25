<?php
/**
 * Breadcrumb trail. Args: crumbs (array of [label, url]; defaults to fbf_crumbs()).
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_crumbs = isset( $args['crumbs'] ) ? $args['crumbs'] : fbf_crumbs();
?>
<?php if ( $fbf_crumbs ) : ?>
<nav class="crumbs" aria-label="<?php esc_attr_e( 'Breadcrumb', 'fivebyfive' ); ?>">
	<ol>
		<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'fivebyfive' ); ?></a></li>
		<?php foreach ( $fbf_crumbs as $fbf_i => $fbf_crumb ) : ?>
		<li>
			<?php if ( count( $fbf_crumbs ) - 1 === $fbf_i ) : ?>
				<span aria-current="page"><?php echo esc_html( $fbf_crumb[0] ); ?></span>
			<?php elseif ( ! empty( $fbf_crumb[1] ) ) : ?>
				<a href="<?php echo esc_url( $fbf_crumb[1] ); ?>"><?php echo esc_html( $fbf_crumb[0] ); ?></a>
			<?php else : ?>
				<span><?php echo esc_html( $fbf_crumb[0] ); ?></span>
			<?php endif; ?>
		</li>
		<?php endforeach; ?>
	</ol>
</nav>
<?php endif; ?>
