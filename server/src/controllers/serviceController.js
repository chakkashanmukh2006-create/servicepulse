import { Service } from '../models/Service.js';
import { CheckLog } from '../models/CheckLog.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateServiceInput } from '../validators/serviceValidator.js';
import { runEndpointCheck } from '../services/healthChecker.js';

export async function listServices(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { url: regex }];
    }

    const [services, allServices] = await Promise.all([
      Service.find(filter).sort({ updatedAt: -1 }),
      Service.find({}, 'status lastLatencyMs'),
    ]);

    const summary = {
      total: allServices.length,
      up: allServices.filter((s) => s.status === 'UP').length,
      degraded: allServices.filter((s) => s.status === 'DEGRADED').length,
      down: allServices.filter((s) => s.status === 'DOWN').length,
      pending: allServices.filter((s) => s.status === 'PENDING').length,
      avgLatencyMs: null,
    };

    const latencies = allServices
      .map((s) => s.lastLatencyMs)
      .filter((val) => typeof val === 'number');

    if (latencies.length > 0) {
      summary.avgLatencyMs = Math.round(
        latencies.reduce((acc, v) => acc + v, 0) / latencies.length
      );
    }

    res.json({ services, summary });
  } catch (err) {
    next(err);
  }
}

export async function createService(req, res, next) {
  try {
    const data = validateServiceInput(req.body, { partial: false });
    const service = await Service.create(data);
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
}

export async function updateService(req, res, next) {
  try {
    const data = validateServiceInput(req.body, { partial: true });
    const service = await Service.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      throw new AppError('Service not found', 404);
    }

    res.json({ service });
  } catch (err) {
    next(err);
  }
}

export async function deleteService(req, res, next) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      throw new AppError('Service not found', 404);
    }

    await CheckLog.deleteMany({ serviceId: service._id });
    res.json({ message: 'Service and check history deleted' });
  } catch (err) {
    next(err);
  }
}

async function executeAndSaveCheck(service) {
  const result = await runEndpointCheck(service);
  const checkedAt = new Date();

  const log = await CheckLog.create({
    serviceId: service._id,
    status: result.status,
    statusCode: result.statusCode,
    latencyMs: result.latencyMs,
    errorMessage: result.errorMessage,
    checkedAt,
  });

  service.status = result.status;
  service.lastStatusCode = result.statusCode;
  service.lastLatencyMs = result.latencyMs;
  service.lastError = result.errorMessage;
  service.lastCheckedAt = checkedAt;
  await service.save();

  return { service, log };
}

export async function triggerHealthCheck(req, res, next) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      throw new AppError('Service not found', 404);
    }

    const { service: updated, log } = await executeAndSaveCheck(service);
    res.json({ service: updated, log });
  } catch (err) {
    next(err);
  }
}

export async function checkAllServices(_req, res, next) {
  try {
    const services = await Service.find({});
    const settled = await Promise.allSettled(
      services.map((service) => executeAndSaveCheck(service))
    );

    const checked = settled
      .filter((item) => item.status === 'fulfilled')
      .map((item) => item.value.service);

    res.json({ checkedCount: checked.length, services: checked });
  } catch (err) {
    next(err);
  }
}

export async function getServiceLogs(req, res, next) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      throw new AppError('Service not found', 404);
    }

    const logs = await CheckLog.find({ serviceId: service._id })
      .sort({ checkedAt: -1 })
      .limit(20);

    const healthyCount = logs.filter(
      (log) => log.status === 'UP' || log.status === 'DEGRADED'
    ).length;

    const uptimePercent =
      logs.length > 0 ? Math.round((healthyCount / logs.length) * 100) : null;

    res.json({ service, logs, uptimePercent });
  } catch (err) {
    next(err);
  }
}
