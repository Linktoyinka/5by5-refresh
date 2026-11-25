<?php
/**
 * Search form. Each instance gets a unique id so its label stays tied to it.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$fbf_search_id = wp_unique_id( 'search-' );
?>
<form role="search" method="get" class="search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="search-form__label" for="<?php echo esc_attr( $fbf_search_id ); ?>"><?php esc_html_e( 'Search 5by5', 'fivebyfive' ); ?></label>
	<div class="search-form__row">
		<input class="search-form__input" type="search" id="<?php echo esc_attr( $fbf_search_id ); ?>" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" autocomplete="off">
		<button class="btn btn--lime btn--sm" type="submit"><?php esc_html_e( 'Search', 'fivebyfive' ); ?></button>
	</div>
</form>
