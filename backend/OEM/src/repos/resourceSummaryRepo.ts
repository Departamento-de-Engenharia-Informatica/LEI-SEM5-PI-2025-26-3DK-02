import { Service, Inject } from 'typedi';
import { Document, Model } from 'mongoose';
import { IOperationPlanPersistence } from '../dataschema/IOperationPlanPersistence';
import { ResourceSummary } from '../domain/resourceSummary';

export interface IResourceSummaryRepo {
    getSummary(
        resourceType: string,
        resourceId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ResourceSummary>;
}

@Service()
export default class ResourceSummaryRepo implements IResourceSummaryRepo {

    constructor(
        @Inject('operationPlanModel') private operationPlanModel: Model<IOperationPlanPersistence & Document>
    ) {}

    public async getSummary(
        resourceType: string,
        resourceId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ResourceSummary> {

        // Aggregate EXISTING Operation Plans
        const result = await this.operationPlanModel.aggregate([
            {
                // Match saved operation plans in the date range
                $match: {
                    startDate: { $gte: startDate },
                    endDate: { $lte: endDate },
                    status: 'SAVED' // Only saved plans (per AC)
                }
            },
            {
                // Unwind resources array to filter by specific resource
                $unwind: '$resources'
            },
            {
                // Match specific resource type and ID
                $match: {
                    'resources.resourceType': resourceType,
                    'resources.resourceId': resourceId
                }
            },
            {
                // Group and calculate totals
                $group: {
                    _id: {
                        resourceType: '$resources.resourceType',
                        resourceId: '$resources.resourceId'
                    },
                    totalAllocatedTime: {
                        $sum: {
                            $divide: [
                                { $subtract: ['$endDate', '$startDate'] },
                                60000 // Convert milliseconds to minutes
                            ]
                        }
                    },
                    numberOfOperations: { $sum: 1 }
                }
            }
        ]);

        // If no results, return empty summary
        if (!result || result.length === 0) {
            const emptyOrError = ResourceSummary.create({
                resourceType,
                resourceId,
                totalAllocatedTime: 0,
                numberOfOperations: 0,
                startDate,
                endDate
            });
            return emptyOrError.getValue();
        }

        const data = result[0];
        const summaryOrError = ResourceSummary.create({
            resourceType,
            resourceId,
            totalAllocatedTime: Math.round(data.totalAllocatedTime * 100) / 100, // Round to 2 decimals
            numberOfOperations: data.numberOfOperations,
            startDate,
            endDate
        });

        return summaryOrError.getValue();
    }
}