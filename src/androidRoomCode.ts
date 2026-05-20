/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const kotlinRoomEntityCode = `// 1. Entity: OvertimeRecord.kt
package com.modutrack.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "overtime_records")
data class OvertimeRecord(
    @PrimaryKey val date: String, // format YYYY-MM-DD
    val moduleType: String,       // "modulo_1" or "modulo_2"
    val amount: Double,
    val notes: String = ""
)`;

export const kotlinDaoCode = `// 2. DAO: OvertimeDao.kt
package com.modutrack.data

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface OvertimeDao {
    @Query("SELECT * FROM overtime_records ORDER BY date DESC")
    fun getAllRecords(): Flow<List<OvertimeRecord>>

    @Query("SELECT * FROM overtime_records WHERE date LIKE :monthQuery || '%' ORDER BY date ASC")
    fun getRecordsByMonth(monthQuery: String): Flow<List<OvertimeRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRecord(record: OvertimeRecord)

    @Delete
    suspend fun deleteRecord(record: OvertimeRecord)

    @Query("DELETE FROM overtime_records WHERE date = :date")
    suspend fun deleteByDate(date: String)
}`;

export const kotlinDatabaseCode = `// 3. Database: AppDatabase.kt
package com.modutrack.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(entities = [OvertimeRecord::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() {
    abstract fun overtimeDao(): OvertimeDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "modutrack_database"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}`;

export const kotlinSettingsStoreCode = `// 4. SharedPreferences / DataStore: SettingsRepository.kt
package com.modutrack.data

import android.content.Context
import androidx.datastore.preferences.core.*
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore("app_settings")

class SettingsRepository(private val context: Context) {
    companion object {
        val MOD1_VAL = doublePreferencesKey("module_1_val")
        val MOD2_VAL = doublePreferencesKey("module_2_val")
        val ALARM_TIME = stringPreferencesKey("alarm_time")
        val CURRENCY = stringPreferencesKey("currency")
    }

    val module1Value: Flow<Double> = context.dataStore.data.map { it[MOD1_VAL] ?: 12000.0 }
    val module2Value: Flow<Double> = context.dataStore.data.map { it[MOD2_VAL] ?: 24000.0 }
    val alarmTime: Flow<String> = context.dataStore.data.map { it[ALARM_TIME] ?: "18:00" }
    val currency: Flow<String> = context.dataStore.data.map { it[CURRENCY] ?: "$" }

    suspend fun saveValues(mod1: Double, mod2: Double, alarm: String, curr: String) {
        context.dataStore.edit { prefs ->
            prefs[MOD1_VAL] = mod1
            prefs[MOD2_VAL] = mod2
            prefs[ALARM_TIME] = alarm
            prefs[CURRENCY] = curr
        }
    }
}`;

export const kotlinWorkManagerCode = `// 5. WorkManager: DailyReminderWorker.kt
package com.modutrack.worker

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.*
import com.modutrack.MainActivity
import com.modutrack.R
import java.util.concurrent.TimeUnit

class DailyReminderWorker(context: Context, params: WorkerParameters) : Worker(context, params) {

    override fun doWork(): Result {
        showNotification()
        return Result.success()
    }

    private fun showNotification() {
        val intent = Intent(applicationContext, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        val pendingIntent = PendingIntent.getActivity(
            applicationContext, 0, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val channelId = "daily_overtime_tracker"
        val notificationManager = applicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, "Recordatorios Diarios", NotificationManager.IMPORTANCE_DEFAULT)
            notificationManager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(applicationContext, channelId)
            .setSmallIcon(R.drawable.ic_notification_clock)
            .setContentTitle("¿Hasta qué hora trabajaste hoy?")
            .setContentText("Haz clic aquí para registrar tus horas extras")
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .addAction(0, "No trabajé extras", pendingIntent) // simplified custom action
            .build()

        notificationManager.notify(101, notification)
    }

    companion object {
        fun schedule(context: Context) {
            val workRequest = PeriodicWorkRequestBuilder<DailyReminderWorker>(24, TimeUnit.HOURS)
                .setInitialDelay(calculateDelayTo18PM(), TimeUnit.MILLISECONDS)
                .build()
            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                "daily_reminder",
                ExistingPeriodicWorkPolicy.REPLACE,
                workRequest
            )
        }

        private fun calculateDelayTo18PM(): Long {
            // Calculates milliseconds required to reach 18:00hs relative to now
            return 3600000L // mock calculation representation
        }
    }
}`;
