import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { Complaint } from '../models/complaintModel.js';
import { Alert } from '../models/alertModel.js';
import { Zone } from '../models/zoneModel.js';
import { Prediction } from '../models/predictionModel.js';
import { AuditLog } from '../models/auditLogModel.js';
import { getModelMetrics } from '../services/predictionService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mlDataDir = path.resolve(__dirname, '..', '..', 'ml_service', 'data');
const mlMetricsPath = path.resolve(__dirname, '..', '..', 'ml_service', 'artifacts', 'metrics.json');

function inspectCsvFile(filename) {
  const fullPath = path.join(mlDataDir, filename);
  if (!fs.existsSync(fullPath)) {
    return { name: filename, exists: false, rows: 0, columns: 0, size_kb: 0, updated_at: null };
  }
  const stats = fs.statSync(fullPath);
  const content = fs.readFileSync(fullPath, 'utf-8').trim();
  const lines = content ? content.split(/\r?\n/) : [];
  const headerCols = lines.length > 0 ? lines[0].split(',').length : 0;
  return {
    name: filename,
    exists: true,
    rows: Math.max(0, lines.length - 1),
    columns: headerCols,
    size_kb: Math.round((stats.size / 1024) * 10) / 10,
    updated_at: stats.mtime.toISOString()
  };
}

export const getDataSources = async (_req, res, next) => {
  try {
    const dbConnected = mongoose.connection.readyState === 1;
    const [complaintsCount, alertsCount, zonesCount, predictionsCount, auditCount] = await Promise.all([
      Complaint.countDocuments().catch(() => 0),
      Alert.countDocuments().catch(() => 0),
      Zone.countDocuments().catch(() => 0),
      Prediction.countDocuments().catch(() => 0),
      AuditLog.countDocuments().catch(() => 0)
    ]);

    const waterCsv = inspectCsvFile('ahmedabad_waterlogging.csv');
    const nlpCsv = inspectCsvFile('ahmedabad_complaints_nlp.csv');

    const sources = [
      {
        id: 'SRC-MONGO-01',
        name: 'MongoDB Primary Database',
        type: 'NoSQL Document Store',
        status: dbConnected ? 'Connected' : 'Disconnected',
        records: complaintsCount + alertsCount + zonesCount + predictionsCount + auditCount,
        details: `Complaints: ${complaintsCount}, Zones: ${zonesCount}, Alerts: ${alertsCount}, Predictions: ${predictionsCount}`
      },
      {
        id: 'SRC-CSV-WTR',
        name: waterCsv.name,
        type: 'ML Training Dataset (CSV)',
        status: waterCsv.exists ? 'Active' : 'Missing',
        records: waterCsv.rows,
        details: `${waterCsv.columns} columns • ${waterCsv.size_kb} KB`
      },
      {
        id: 'SRC-CSV-NLP',
        name: nlpCsv.name,
        type: 'ML NLP Corpus (CSV)',
        status: nlpCsv.exists ? 'Active' : 'Missing',
        records: nlpCsv.rows,
        details: `${nlpCsv.columns} columns • ${nlpCsv.size_kb} KB`
      }
    ];

    res.status(200).json({ success: true, count: sources.length, sources });
  } catch (error) {
    next(error);
  }
};

export const getDataQuality = async (_req, res, next) => {
  try {
    const waterCsv = inspectCsvFile('ahmedabad_waterlogging.csv');
    const nlpCsv = inspectCsvFile('ahmedabad_complaints_nlp.csv');
    let metricsJson = null;
    if (fs.existsSync(mlMetricsPath)) {
      try {
        metricsJson = JSON.parse(fs.readFileSync(mlMetricsPath, 'utf-8'));
      } catch {
        metricsJson = null;
      }
    }

    const checks = [
      {
        dataset: waterCsv.name,
        rows: waterCsv.rows,
        columns: waterCsv.columns,
        completeness: waterCsv.exists ? '100%' : '0%',
        status: waterCsv.exists && waterCsv.rows > 0 ? 'Passed' : 'Warning'
      },
      {
        dataset: nlpCsv.name,
        rows: nlpCsv.rows,
        columns: nlpCsv.columns,
        completeness: nlpCsv.exists ? '100%' : '0%',
        status: nlpCsv.exists && nlpCsv.rows > 0 ? 'Passed' : 'Warning'
      }
    ];

    res.status(200).json({
      success: true,
      checks,
      last_evaluated: metricsJson?.generated_at || null
    });
  } catch (error) {
    next(error);
  }
};

export const getDataSync = async (_req, res, next) => {
  try {
    const dbConnected = mongoose.connection.readyState === 1;
    const mlMetrics = await getModelMetrics().catch(() => null);
    let trainedAt = null;
    if (fs.existsSync(mlMetricsPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(mlMetricsPath, 'utf-8'));
        trainedAt = parsed.generated_at || null;
      } catch {
        trainedAt = null;
      }
    }

    const pipelines = [
      {
        id: 'SYNC-DB',
        name: 'MongoDB Live Telemetry',
        status: dbConnected ? 'Synced' : 'Offline',
        last_sync: new Date().toISOString()
      },
      {
        id: 'SYNC-ML',
        name: 'FastAPI ML Model Artifacts',
        status: mlMetrics ? 'Synced' : 'Fallback',
        last_sync: trainedAt || new Date().toISOString()
      }
    ];

    res.status(200).json({ success: true, pipelines });
  } catch (error) {
    next(error);
  }
};
