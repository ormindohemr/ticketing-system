<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
public function up()
{
    Schema::table('users', function (Blueprint $table) {
        $table->string('contact_number')->nullable()->after('email');
        $table->string('position')->nullable()->after('contact_number');

        $table->foreignId('department_id')
            ->nullable()
            ->after('position')
            ->constrained('departments')
            ->nullOnDelete();

        $table->foreignId('facility_id')
            ->nullable()
            ->after('department_id')
            ->constrained('facilities')
            ->nullOnDelete();
    });
}

    /**
     * Reverse the migrations.
     */
public function down()
{
    Schema::table('users', function (Blueprint $table) {
        $table->dropForeign(['department_id']);
        $table->dropForeign(['facility_id']);

        $table->dropColumn([
            'contact_number',
            'position',
            'department_id',
            'facility_id',
        ]);
    });
}
};
