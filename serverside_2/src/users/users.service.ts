// // import { Injectable } from '@nestjs/common';
// // import { PrismaService } from '../prisma/prisma.service';

// // @Injectable()
// // export class UsersService {
// //   constructor(private prisma: PrismaService) {}


// //   findByEmail(email: string) {
// //     return this.prisma.user.findUnique({
// //       where: { email },
// //     });
// //   }

// //   create(data: {
// //     name: string;
// //     nickname?: string;
// //     email: string;
// //     address?: string;
// //     birthday?: Date;
// //     gender: any;
// //     password: string;
// //     role?: any;
// //     profileImage?: string;
// //   }) {
// //     return this.prisma.user.create({
// //       data,
// //       select: {
// //         id: true,
// //         name: true,
// //         email: true,
// //         role: true,
// //         profileImage: true,
// //         createdAt: true,
// //       },
// //     });
// //   }


// //   findById(id: string) {
// //     return this.prisma.user.findUnique({
// //       where: { id },
// //     });
// //   }

// //   updatePassword(id: string, password: string) {
// //     return this.prisma.user.update({
// //       where: { id },
// //       data: { password },
// //     });
// //   }
// // }


// import { Injectable } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';

// @Injectable()
// export class UsersService {
//   constructor(private prisma: PrismaService) {}

//   findByEmail(email: string) {
//     return this.prisma.user.findUnique({
//       where: { email },
//     });
//   }

//   create(data: {
//     name: string;
//     nickname?: string;
//     email: string;
//     address?: string;
//     birthday?: Date;
//     gender: any;
//     password: string;
//     role?: any;
//     profileImage?: string;
//   }) {
//     return this.prisma.user.create({
//       data,
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         role: true,
//         profileImage: true,
//         createdAt: true,
//       },
//     });
//   }

//   findById(id: string) {
//     return this.prisma.user.findUnique({
//       where: { id },
//     });
//   }

//   updatePassword(id: string, password: string) {
//     return this.prisma.user.update({
//       where: { id },
//       data: { password },
//     });
//   }

//   /* ✅ ADD THIS METHOD */
//   findAll() {
//     return this.prisma.user.findMany({
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         address: true,
//         birthday: true,
//         gender: true,
//         role: true,
//         profileImage: true,
//         createdAt: true,
//       },
//     });
//   }
// }

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserStatus } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  create(data: {
    name: string;
    nickname?: string;
    email: string;
    address?: string;
    birthday?: Date;
    gender: any;
    password: string;
    role?: any;
    profileImage?: string;
  }) {
    return this.prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        profileImage: true,
        createdAt: true,
      },
    });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  updatePassword(id: string, password: string) {
    return this.prisma.user.update({
      where: { id },
      data: { password },
    });
  }

  /* ✅ UPDATE USER STATUS */
updateStatus(id: string, status: UserStatus) {
  return this.prisma.user.update({
    where: { id },
    data: { status },
  });
}


  /* ✅ RETURN STATUS */
  findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        birthday: true,
        gender: true,
        role: true,
        profileImage: true,
        status: true, // 🔥 IMPORTANT
        createdAt: true,
      },
    });
  }
}
