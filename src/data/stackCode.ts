export type StackCategory = 'flutter' | 'laravel' | 'pgadmin';

export interface StackFileItem {
  id: string;
  category: StackCategory;
  path: string;
  language: string;
  summary: string;
  content: string;
}

export const STACK_FILES: StackFileItem[] = [
  {
    id: 'flutter-pubspec',
    category: 'flutter',
    path: 'flutter_app/pubspec.yaml',
    language: 'yaml',
    summary: 'Flutter Android + iOS dependencies (4K video, offline downloads, Khmer localization)',
    content: `name: kasatop_film
description: KASATOP Film — Prime Video-inspired Khmer & English 4K streaming app for Android & iOS.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.4.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter
  intl: ^0.19.0
  dio: ^5.7.0
  provider: ^6.1.2
  video_player: ^2.9.2
  cached_network_image: ^3.4.1
  path_provider: ^2.1.5
  sqflite: ^2.4.1
  google_fonts: ^6.2.1

flutter:
  uses-material-design: true
`,
  },
  {
    id: 'flutter-theme',
    category: 'flutter',
    path: 'flutter_app/lib/theme/kasatop_theme.dart',
    language: 'dart',
    summary: 'Dark Navy + Electric Blue Material 3 theme with Kantumruy Pro & Plus Jakarta Sans',
    content: `import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class KasatopTheme {
  static const Color navyBg = Color(0xFF070C18);
  static const Color navySurface = Color(0xFF0D1526);
  static const Color navyElevated = Color(0xFF131F38);
  static const Color navyBorder = Color(0xFF1D2D4D);
  static const Color electricBlue = Color(0xFF00A8E8);
  static const Color skyHighlight = Color(0xFF38BDF8);

  static ThemeData darkTheme(String langCode) {
    final baseText = langCode == 'km'
        ? GoogleFonts.kantumruyProTextTheme(ThemeData.dark().textTheme)
        : GoogleFonts.plusJakartaSansTextTheme(ThemeData.dark().textTheme);

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: navyBg,
      colorScheme: const ColorScheme.dark(
        primary: electricBlue,
        secondary: skyHighlight,
        surface: navySurface,
        onPrimary: navyBg,
        onSurface: Color(0xFFF1F5F9),
      ),
      textTheme: baseText,
      appBarTheme: const AppBarTheme(
        backgroundColor: navyBg,
        elevation: 0,
        centerTitle: false,
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: navySurface,
        selectedItemColor: electricBlue,
        unselectedItemColor: Color(0xFF94A3B8),
        type: BottomNavigationBarType.fixed,
      ),
    );
  }
}
`,
  },
  {
    id: 'flutter-api',
    category: 'flutter',
    path: 'flutter_app/lib/services/kasatop_api_service.dart',
    language: 'dart',
    summary: 'Dio HTTP client talking to Laravel 11 + PostgreSQL backend',
    content: `import 'package:dio/dio.dart';

class KasatopApiService {
  final Dio _dio;

  KasatopApiService({String baseUrl = 'http://10.0.2.2:8000/api/v1'})
      : _dio = Dio(BaseOptions(
          baseUrl: baseUrl,
          connectTimeout: const Duration(seconds: 8),
          receiveTimeout: const Duration(seconds: 15),
          headers: {'Accept': 'application/json'},
        ));

  Future<List<dynamic>> fetchTitles({String type = 'all', String query = ''}) async {
    final res = await _dio.get('/titles', queryParameters: {
      if (type != 'all') 'type': type,
      if (query.isNotEmpty) 'q': query,
    });
    return res.data['data'] as List<dynamic>;
  }

  Future<Map<String, dynamic>> fetchTitleDetails(String id) async {
    final res = await _dio.get('/titles/$id');
    return res.data['data'] as Map<String, dynamic>;
  }

  Future<void> toggleWatchlist(String titleId) async {
    await _dio.post('/watchlist/toggle', data: {'title_id': titleId});
  }

  Future<void> registerDownload(String titleId, {String quality = '4K UHD', String? episodeId}) async {
    await _dio.post('/downloads', data: {
      'title_id': titleId,
      'quality': quality,
      if (episodeId != null) 'episode_id': episodeId,
    });
  }
}
`,
  },
  {
    id: 'flutter-home',
    category: 'flutter',
    path: 'flutter_app/lib/screens/home_screen.dart',
    language: 'dart',
    summary: 'Browse Home screen with All/Movies/TV Series chips, 4K Hero card & bottom navigation',
    content: `import 'package:flutter/material.dart';
import '../theme/kasatop_theme.dart';

class HomeScreen extends StatefulWidget {
  final String languageCode;
  final VoidCallback onToggleLanguage;

  const HomeScreen({
    super.key,
    required this.languageCode,
    required this.onToggleLanguage,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _tabIndex = 0;
  String _filter = 'all';

  @override
  Widget build(BuildContext context) {
    final isKhmer = widget.languageCode == 'km';
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'KASATOP Film',
          style: TextStyle(fontWeight: FontWeight.w700, letterSpacing: -0.3),
        ),
        actions: [
          TextButton(
            onPressed: widget.onToggleLanguage,
            child: Text(
              isKhmer ? 'EN' : 'ខ្មែរ',
              style: const TextStyle(color: KasatopTheme.skyHighlight, fontWeight: FontWeight.w600),
            ),
          ),
          IconButton(onPressed: () {}, icon: const Icon(Icons.search)),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Row(
            children: [
              _filterChip('all', isKhmer ? 'ទាំងអស់' : 'All'),
              const SizedBox(width: 8),
              _filterChip('movie', isKhmer ? 'ភាពយន្ត' : 'Movies'),
              const SizedBox(width: 8),
              _filterChip('series', isKhmer ? 'រឿងភាគ' : 'TV Series'),
            ],
          ),
          const SizedBox(height: 16),
          // Hero 4K Spotlight Banner
          Container(
            height: 210,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
              color: KasatopTheme.navySurface,
              border: Border.all(color: KasatopTheme.navyBorder),
            ),
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                Text(
                  isKhmer ? 'រឿងនិទានអប្សរា' : 'The Last Warrior',
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: KasatopTheme.electricBlue,
                    foregroundColor: KasatopTheme.navyBg,
                  ),
                  onPressed: () {},
                  icon: const Icon(Icons.play_arrow),
                  label: Text(isKhmer ? 'ទស្សនាឥឡូវ' : 'Watch Now'),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _tabIndex,
        onTap: (idx) => setState(() => _tabIndex = idx),
        items: [
          BottomNavigationBarItem(icon: const Icon(Icons.home_filled), label: isKhmer ? 'ទំព័រដើម' : 'Home'),
          BottomNavigationBarItem(icon: const Icon(Icons.search), label: isKhmer ? 'ស្វែងរក' : 'Search'),
          BottomNavigationBarItem(icon: const Icon(Icons.download), label: isKhmer ? 'ទាញយក' : 'Downloads'),
          BottomNavigationBarItem(icon: const Icon(Icons.bookmark), label: isKhmer ? 'បញ្ជីទស្សនា' : 'Watchlist'),
        ],
      ),
    );
  }

  Widget _filterChip(String key, String label) {
    final active = _filter == key;
    return ChoiceChip(
      label: Text(label),
      selected: active,
      selectedColor: KasatopTheme.electricBlue,
      backgroundColor: KasatopTheme.navySurface,
      labelStyle: TextStyle(color: active ? KasatopTheme.navyBg : Colors.white),
      onSelected: (_) => setState(() => _filter = key),
    );
  }
}
`,
  },
  {
    id: 'laravel-routes',
    category: 'laravel',
    path: 'laravel_api/routes/api.php',
    language: 'php',
    summary: 'Laravel 11 REST API routes for Catalog, Watchlist, and 4K Offline Downloads',
    content: `<?php

use App\\Http\\Controllers\\Api\\TitleController;
use App\\Http\\Controllers\\Api\\WatchlistController;
use App\\Http\\Controllers\\Api\\DownloadController;
use Illuminate\\Support\\Facades\\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json(['status' => 'ok', 'app' => 'KASATOP Film API']));

    // Movies & TV Series Catalog (Khmer + English)
    Route::get('/titles', [TitleController::class, 'index']);
    Route::get('/titles/{id}', [TitleController::class, 'show']);

    // Watchlist
    Route::get('/watchlist', [WatchlistController::class, 'index']);
    Route::post('/watchlist/toggle', [WatchlistController::class, 'toggle']);

    // Offline 4K Downloads
    Route::get('/downloads', [DownloadController::class, 'index']);
    Route::post('/downloads', [DownloadController::class, 'store']);
    Route::delete('/downloads/{id}', [DownloadController::class, 'destroy']);
});
`,
  },
  {
    id: 'laravel-migration',
    category: 'laravel',
    path: 'laravel_api/database/migrations/2026_01_01_000001_create_kasatop_tables.php',
    language: 'php',
    summary: 'PostgreSQL migration for titles, episodes, cast, watchlists, and downloads',
    content: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('titles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('slug')->unique();
            $table->enum('type', ['movie', 'series'])->index();
            $table->boolean('is_featured')->default(false);
            $table->string('title_en');
            $table->string('title_km');
            $table->smallInteger('release_year')->index();
            $table->string('duration_label');
            $table->decimal('rating', 3, 1)->default(4.5);
            $table->string('quality')->default('4K UHD');
            $table->decimal('file_size_gb', 5, 2)->default(2.50);
            $table->text('synopsis_en');
            $table->text('synopsis_km');
            $table->string('poster_url');
            $table->string('hero_url')->nullable();
            $table->string('stream_manifest_4k');
            $table->jsonb('audio_tracks');
            $table->jsonb('subtitle_tracks');
            $table->timestamps();
        });

        Schema::create('episodes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('title_id')->constrained('titles')->cascadeOnDelete();
            $table->unsignedSmallInteger('episode_number');
            $table->string('title_en');
            $table->string('title_km');
            $table->string('duration_label');
            $table->decimal('file_size_gb', 5, 2);
            $table->text('synopsis_en');
            $table->text('synopsis_km');
            $table->string('stream_manifest_4k');
            $table->timestamps();
        });

        Schema::create('watchlists', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('device_token')->index();
            $table->foreignUuid('title_id')->constrained('titles')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['device_token', 'title_id']);
        });

        Schema::create('downloads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('device_token')->index();
            $table->foreignUuid('title_id')->constrained('titles')->cascadeOnDelete();
            $table->foreignUuid('episode_id')->nullable()->constrained('episodes')->nullOnDelete();
            $table->string('quality')->default('4K UHD');
            $table->decimal('size_gb', 5, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('downloads');
        Schema::dropIfExists('watchlists');
        Schema::dropIfExists('episodes');
        Schema::dropIfExists('titles');
    }
};
`,
  },
  {
    id: 'laravel-controller',
    category: 'laravel',
    path: 'laravel_api/app/Http/Controllers/Api/TitleController.php',
    language: 'php',
    summary: 'Eloquent PostgreSQL query controller supporting Khmer/English search and 4K filtering',
    content: `<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Models\\FilmTitle;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;

class TitleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = FilmTitle::query()->with('episodes');

        if ($request->filled('type') && in_array($request->string('type'), ['movie', 'series'], true)) {
            $query->where('type', $request->string('type'));
        }

        if ($request->filled('q')) {
            $term = '%' . mb_strtolower($request->string('q')) . '%';
            $query->where(function ($sub) use ($term) {
                $sub->whereRaw('LOWER(title_en) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(title_km) LIKE ?', [$term]);
            });
        }

        return response()->json([
            'data' => $query->orderByDesc('is_featured')->orderByDesc('release_year')->get(),
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $title = FilmTitle::with('episodes')->where('id', $id)->orWhere('slug', $id)->firstOrFail();

        return response()->json(['data' => $title]);
    }
}
`,
  },
  {
    id: 'pgadmin-compose',
    category: 'pgadmin',
    path: 'docker-compose.yml',
    language: 'yaml',
    summary: 'Full Laravel + Nginx + PostgreSQL 16 + pgAdmin4 container orchestration',
    content: `services:
  postgres:
    image: postgres:16-alpine
    container_name: kasatop_postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: kasatop_film
      POSTGRES_USER: kasatop
      POSTGRES_PASSWORD: kasatop_secure_password
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/01_schema.sql:ro

  pgadmin:
    image: dpage/pgadmin4:8
    container_name: kasatop_pgadmin4
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@kasatopfilm.com
      PGADMIN_DEFAULT_PASSWORD: admin_password
    ports:
      - "5050:80"
    volumes:
      - pgadmin_data:/var/lib/pgadmin
      - ./pgadmin/servers.json:/pgadmin4/servers.json:ro
    depends_on:
      - postgres

  laravel_api:
    build:
      context: ./laravel_api
    container_name: kasatop_laravel
    restart: unless-stopped
    ports:
      - "8000:8000"
    environment:
      DB_CONNECTION: pgsql
      DB_HOST: postgres
      DB_PORT: 5432
      DB_DATABASE: kasatop_film
      DB_USERNAME: kasatop
      DB_PASSWORD: kasatop_secure_password
    depends_on:
      - postgres

volumes:
  pg_data:
  pgadmin_data:
`,
  },
  {
    id: 'pgadmin-servers',
    category: 'pgadmin',
    path: 'pgadmin/servers.json',
    language: 'json',
    summary: 'Auto-registers KASATOP Film PostgreSQL database inside pgAdmin4 on startup',
    content: `{
  "Servers": {
    "1": {
      "Name": "KASATOP Film PostgreSQL",
      "Group": "KASATOP Production",
      "Host": "postgres",
      "Port": 5432,
      "MaintenanceDB": "kasatop_film",
      "Username": "kasatop",
      "SSLMode": "prefer"
    }
  }
}
`,
  },
  {
    id: 'pgadmin-schema',
    category: 'pgadmin',
    path: 'database/schema.sql',
    language: 'sql',
    summary: 'PostgreSQL 16 DDL + bilingual Khmer/English seed rows for pgAdmin4 Query Tool',
    content: `CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS titles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(120) UNIQUE NOT NULL,
  type VARCHAR(16) NOT NULL CHECK (type IN ('movie', 'series')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  title_en VARCHAR(200) NOT NULL,
  title_km VARCHAR(200) NOT NULL,
  release_year SMALLINT NOT NULL,
  duration_label VARCHAR(40) NOT NULL,
  rating NUMERIC(3,1) NOT NULL DEFAULT 4.8,
  quality VARCHAR(20) NOT NULL DEFAULT '4K UHD',
  file_size_gb NUMERIC(5,2) NOT NULL DEFAULT 2.90,
  audio_tracks JSONB NOT NULL DEFAULT '["Khmer Dub","English 5.1"]'::jsonb,
  subtitle_tracks JSONB NOT NULL DEFAULT '["Khmer Sub","English Sub"]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO titles (slug, type, is_featured, title_en, title_km, release_year, duration_label, rating, quality, file_size_gb)
VALUES
  ('the-last-warrior', 'movie', TRUE, 'The Last Warrior', 'រឿងនិទានអប្សរា', 2026, '2h 15m', 4.9, '4K UHD', 3.20),
  ('the-last-battle', 'movie', FALSE, 'The Last Battle', 'សមរភូមិចុងក្រោយ', 2026, '2h 08m', 4.8, '4K UHD', 2.90),
  ('romance-in-phnom-penh', 'movie', FALSE, 'Romance in Phnom Penh', 'ស្នេហានៅភ្នំពេញ', 2026, '1h 54m', 4.7, '4K UHD', 2.40),
  ('mekong-echoes', 'series', FALSE, 'Mekong Echoes', 'សំឡេងទន្លេមេគង្គ', 2026, '4 Episodes', 4.9, '4K UHD', 4.80)
ON CONFLICT (slug) DO NOTHING;
`,
  },
];
