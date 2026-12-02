<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('tickets', function (Blueprint $table) {

            $table->string('email')->nullable()->after('user_id');

            $table->string('fullname')->nullable()->after('email');

            $table->foreignId('facility_id')
                ->nullable()
                ->after('fullname')
                ->constrained('facilities')
                ->nullOnDelete();

            $table->string('system_error_image')->nullable()->after('facility_id');

            $table->text('remote_access')->nullable()->after('system_error_image');
        });
    }

    public function down()
    {
        Schema::table('tickets', function (Blueprint $table) {

            $table->dropForeign(['facility_id']);

            $table->dropColumn([
                'email',
                'fullname',
                'facility_id',
                'system_error_image',
                'remote_access',
            ]);
        });
    }
};