<?php
/**
 * Inner-page hero: breadcrumb, title and intro (the page excerpt).
 *
 * Args: title (string), intro (string), crumbs (array of [label, url]).
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_title  = isset( $args['title'] ) ? $args['title'] : get_the_title();
$fbf_intro  = isset( $args['intro'] ) ? $args['intro'] : fbf_intro();
$fbf_crumbs = isset( $args['crumbs'] ) ? $args['crumbs'] : fbf_crumbs();
?>
<section class="page-hero">
	<div class="wrap page-hero__inner">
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
		<h1 class="page-hero__title"><?php echo esc_html( $fbf_title ); ?></h1>
		<?php if ( $fbf_intro ) : ?>
			<p class="page-hero__intro"><?php echo esc_html( $fbf_intro ); ?></p>
		<?php endif; ?>
	</div>
</section>
