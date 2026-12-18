<?php
/**
 * Theme Hubert: bindet die gebauten Stile und Skripte ein (build/), setzt die Klassen der
 * Seitenfamilie am <body> und liefert die Marke der Kopfleiste. Inhalte und Felder kommen
 * aus dem Plugin hubert-core.
 *
 * @package Hubert
 */

defined( 'ABSPATH' ) || exit;

/** Version einer Theme-Datei für den Cache: ihre Änderungszeit. */
function hubert_dateiversion( string $pfad ): string {
	$datei = get_theme_file_path( $pfad );
	return is_file( $datei ) ? (string) filemtime( $datei ) : wp_get_theme()->get( 'Version' );
}

add_action(
	'after_setup_theme',
	static function () {
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'editor-styles' );
		add_editor_style( array( 'build/hubert.css', 'build/unterseiten.css', 'assets/grundlayout.css' ) );
	}
);

add_action(
	'wp_enqueue_scripts',
	static function () {
		wp_enqueue_style( 'hubert', get_theme_file_uri( 'build/hubert.css' ), array(), hubert_dateiversion( 'build/hubert.css' ) );
		wp_enqueue_style( 'hubert-unterseiten', get_theme_file_uri( 'build/unterseiten.css' ), array( 'hubert' ), hubert_dateiversion( 'build/unterseiten.css' ) );
		wp_enqueue_style( 'hubert-grundlayout', get_theme_file_uri( 'assets/grundlayout.css' ), array( 'hubert-unterseiten' ), hubert_dateiversion( 'assets/grundlayout.css' ) );
		// Die Builds sind ES-Module; ihre nachgeladenen Teile (build/teile, build/unterseiten-teile) holen sie selbst.
		if ( is_front_page() ) {
			wp_enqueue_script_module( 'hubert-start', get_theme_file_uri( 'build/hubert.js' ), array(), hubert_dateiversion( 'build/hubert.js' ) );
		} else {
			wp_enqueue_script_module( 'hubert-unterseiten', get_theme_file_uri( 'build/unterseiten.js' ), array(), hubert_dateiversion( 'build/unterseiten.js' ) );
		}
	}
);

add_action(
	'wp_head',
	static function () {
		echo '<meta name="theme-color" content="#111315">' . "\n";
		echo '<link rel="icon" type="image/png" sizes="144x144" href="' . esc_url( get_theme_file_uri( 'assets/hubert-logo-144.png' ) ) . '">' . "\n";
		// Symbol für den Home-Bildschirm (iOS): Original-Logo auf Weiß mit Rand, 180 × 180 px (externe Prüfung 11.12.2026).
		echo '<link rel="apple-touch-icon" sizes="180x180" href="' . esc_url( get_theme_file_uri( 'assets/apple-touch-icon.png' ) ) . '">' . "\n";
		echo '<link rel="preload" as="font" type="font/woff2" crossorigin href="' . esc_url( get_theme_file_uri( 'assets/fonts/barlow-condensed-700.woff2' ) ) . '">' . "\n";
		// Kleines Kopf-Skript des Seitenübergangs (build/unterseiten-sofort.js), eingebettet wie in der Vorschau.
		$sofort = get_theme_file_path( 'build/unterseiten-sofort.js' );
		if ( ! is_front_page() && is_readable( $sofort ) ) {
			wp_print_inline_script_tag( (string) file_get_contents( $sofort ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- eigene Theme-Datei.
		}
	},
	3
);

add_filter(
	'body_class',
	static function ( array $klassen ): array {
		$familie = 'seite';
		if ( is_singular() && class_exists( 'Hubert\Core\Seo' ) && get_queried_object() instanceof WP_Post ) {
			$familie = Hubert\Core\Seo::familie( get_queried_object() );
		}
		// Bis zur Design-Freigabe ruhig: Die Bausteine der Familien kommen mit den Vorlagen je Familie.
		$bewegung = in_array( $familie, array( 'legal' ), true ) ? 'keine' : 'ruhig';
		array_push( $klassen, 'unterseite', 'unterseite--' . sanitize_html_class( $familie ), 'bewegung--' . $bewegung );
		return $klassen;
	}
);

add_action(
	'init',
	static function () {
		register_block_type(
			'hubert/marke',
			array(
				'api_version'     => 3,
				'title'           => 'Marke (Logo und Name)',
				'category'        => 'theme',
				'render_callback' => static function (): string {
					$klein = get_theme_file_uri( 'assets/hubert-logo-144.png' );
					$gross = get_theme_file_uri( 'assets/hubert-logo.png' );
					return '<a class="kopf__marke" href="' . esc_url( home_url( '/' ) ) . '" aria-label="Joseph Hubert, Startseite"><span class="logo-platte">'
						. '<img src="' . esc_url( $gross ) . '" srcset="' . esc_url( $klein ) . ' 144w, ' . esc_url( $gross ) . ' 512w" sizes="2.5rem" alt="" width="512" height="512"></span>'
						. '<span translate="no">Joseph Hubert</span></a>';
				},
			)
		);
		register_block_type(
			'hubert/kopf-aktionen',
			array(
				'api_version'     => 3,
				'title'           => 'Kopfleiste: Karriere und Menü',
				'category'        => 'theme',
				'render_callback' => static function (): string {
					return '<a class="knopf kopf__karriere" href="' . esc_url( home_url( '/karriere/' ) ) . '">Karriere</a>'
						. '<a class="kopf__schalter" href="#fuss-navigation">Menü</a>';
				},
			)
		);
	}
);
