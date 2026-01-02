import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { User, UserDocument } from './schema/user.schema';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
    const createdUser = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });
    return createdUser.save();
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findOne({ _id: id }).lean().exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email: email }).lean().exec();
  }

  findAll() {
    return this.userModel.find().exec();
  }

  findOne(id: string) {
    return `This action returns a #${id} user`;
  }

  update(id: string, updateUserDto: any) {
    console.log(updateUserDto);
    return `This action updates a #${id} user`;
  }

  async uploadUserData(id: string, path: string, newName?: string) {
    return this.userModel.findByIdAndUpdate(
      id,
      {
        avatarUrl: path,
        userName: newName,
      },
      { new: true },
    );
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}
