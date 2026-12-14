
import {
    getDashboardStatistics
} from '../services/dashboard.services.js';

// GET /api/dashboard/statistics
export const getDashboardStatisticsController = async (req, res, next) => {
    try {
        const statistics = await getDashboardStatistics();

        res.status(200).json({
            success: true,
            data: statistics
        });
    } catch (error) {
        next(error);
    }
};
