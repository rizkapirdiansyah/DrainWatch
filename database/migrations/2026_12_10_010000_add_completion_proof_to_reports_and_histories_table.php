<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('reports', function (Blueprint $table) {
            $table->string('completion_photo')->nullable()->after('photo');
            $table->text('completion_notes')->nullable()->after('completion_photo');
            $table->foreignId('completed_by')
                ->nullable()
                ->after('completion_notes')
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamp('completed_at')->nullable()->after('completed_by');
        });

        Schema::table('report_status_histories', function (Blueprint $table) {
            $table->string('proof_photo')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('report_status_histories', function (Blueprint $table) {
            $table->dropColumn('proof_photo');
        });

        Schema::table('reports', function (Blueprint $table) {
            $table->dropConstrainedForeignId('completed_by');
            $table->dropColumn(['completion_photo', 'completion_notes', 'completed_at']);
        });
    }
};
