import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose'
import { Property } from '../../libs/dto/property/property';
import { Message } from '../../libs/enums/common.enum';
import { PropertyInput } from '../../libs/dto/property/property.input';
import { PropertyUpdate } from '../../libs/dto/property/property.update';
import { MemberService } from '../member/member.service';
import { StatisticModifier, T } from '../../libs/types/common';
import { PropertyStatus } from '../../libs/enums/property.enum';
import { ViewGroup } from '../../libs/enums/view.enum';

@Injectable()
export class PropertyService {
    viewService: any;
    constructor(@InjectModel('Property') private readonly propertyModel: Model<Property>, private memberService: MemberService) {}

    public async createProperty(input: PropertyInput): Promise<Property> {
         try {
                const result = await this.propertyModel.create(input);
                // Increase memberProperties
                await this.memberService.memberStatsEditor({_id: result.memberId, targetKey: 'memberProperties', modifier: 1,});
                return result;
                } catch(err) {
                    console.log("Error, Service.model: ", err);
                    throw new BadRequestException(Message.CREATED_FAILED);
                }
    }

    public async getProperty(memberId: ObjectId, propertyId: ObjectId): Promise<Property> {
        const search: T = {
            _id: propertyId,
            propertyStatus: PropertyStatus.ACTIVE,
        };
        const targetProperty: Property | null = await this.propertyModel.findOne(search).lean<Property>().exec();
        if (!targetProperty) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

        if(memberId) {
            const viewInput = { memberId: memberId, viewRefId: propertyId, viewGroup: ViewGroup.PROPERTY};
            const newView = await this.viewService.recordView(viewInput);
            if(newView) {
                await this.propertyStatsEditor({_id: propertyId, targetKey: 'propertyViews', modifier: 1});
                targetProperty.propertyViews++;
            }
            // meLiked
        }
        targetProperty.memberData = await this.memberService.getMember(null, targetProperty.memberId);
        return targetProperty;
    }

    public async updateProperty(memberId: ObjectId, input: PropertyUpdate): Promise<Property> {
        const { propertyStatus } = input;
        const search: T = {
            _id: input._id,
            memberId: memberId,
            propertyStatus: PropertyStatus.ACTIVE,
        };

        if (propertyStatus === PropertyStatus.SOLD) input.soldAt = new Date();
        else if (propertyStatus === PropertyStatus.DELETE) input.deletedAt = new Date();

        const result = await this.propertyModel.findOneAndUpdate(search, input, { new: true }).exec();
        if (!result) throw new InternalServerErrorException(Message.UPDATED_FAILED);

        // An active listing that is sold or deleted no longer counts toward the agent's properties
        if (input.soldAt || input.deletedAt) {
            await this.memberService.memberStatsEditor({ _id: memberId, targetKey: 'memberProperties', modifier: -1 });
        }

        return result;
    }

    public async propertyStatsEditor(input: StatisticModifier): Promise<Property> {
        const {_id, targetKey, modifier} = input;
        const result = await this.propertyModel
            .findOneAndUpdate({ _id: _id }, { $inc: { [targetKey]: modifier } }, { new: true })
            .exec();
        if (!result) throw new InternalServerErrorException(Message.UPDATED_FAILED);
        return result;
    }
}
