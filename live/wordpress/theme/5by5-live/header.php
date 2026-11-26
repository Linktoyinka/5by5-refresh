<?php
/**
 * Site header.
 *
 * @package FiveByFive_Live
 */

?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main"><?php esc_html_e( 'Skip to content', 'fivebyfive-live' ); ?></a>
<header class="site-header">
	<div class="wrap header-bar">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>"<?php echo is_front_page() ? ' aria-current="page"' : ''; ?>>
			<img src="<?php echo esc_url( FBL_URI . '/assets/img/logo-5by5-live-white-196.webp' ); ?>" width="98" height="50" alt="<?php esc_attr_e( '5by5 Live home', 'fivebyfive-live' ); ?>">
		</a>
		<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
			<span class="nav-toggle-bars" aria-hidden="true"><span></span><span></span></span>
			<span class="nav-toggle-label"><?php esc_html_e( 'Menu', 'fivebyfive-live' ); ?></span>
		</button>
		<nav id="site-nav" class="site-nav" aria-label="<?php esc_attr_e( 'Main', 'fivebyfive-live' ); ?>">
			<?php fbl_primary_menu(); ?>
			<a class="btn btn-signal nav-cta" href="<?php echo esc_url( fbl_quote_url() ); ?>"<?php echo is_page_template( 'templates/quote.php' ) ? ' aria-current="page"' : ''; ?>><?php esc_html_e( 'Request a quote', 'fivebyfive-live' ); ?></a>
		</nav>
	</div>
</header>
<main id="main" tabindex="-1">
