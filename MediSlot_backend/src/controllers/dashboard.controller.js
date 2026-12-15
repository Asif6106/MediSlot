
import { getDashboardStatistics } from '../services/dashboard.services.js';

export const getDashboardStatisticsController = async (req, res, next) => {
    try {
        const statistics = await getDashboardStatistics(req.user);

        if (!statistics) {
            return res.status(404).json({
                success: false,
                message: 'Dashboard profile not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: statistics
        });

    } catch (error) {
        next(error);
    }
};
