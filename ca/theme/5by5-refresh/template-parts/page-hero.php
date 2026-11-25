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
		<?php get_template_part( 'template-parts/crumbs', null, array( 'crumbs' => $fbf_crumbs ) ); ?>
		<h1 class="page-hero__title"><?php echo esc_html( $fbf_title ); ?></h1>
		<?php if ( $fbf_intro ) : ?>
			<p class="page-hero__intro"><?php echo esc_html( $fbf_intro ); ?></p>
		<?php endif; ?>
	</div>
</section>
