export const schema = `
  type PresignedUrlResponse {
    uploadUrl: String!
    key: String!
  }
  
  type AuthPayload {
    token: String!
    user: User!
  }

  type School {
    id: ID!
    name: String!
    subdomain: String!
    adminUsername: String
    logoKey: String
    createdAt: String!
  }

  type User {
    id: ID!
    username: String!
    password: String
    role: String!
    schoolId: String!
    createdAt: String!
  }

  type Student {
    id: ID!
    name: String!
    lastname: String
    email: String
    phone: String
    schoolId: String!
    createdAt: String!
  }

  input CreateSchoolInput {
    name: String!
    subdomain: String!
    logoKey: String
    adminUsername: String
    adminPassword: String
  }

  input UpdateSchoolInput {
    name: String
    subdomain: String
    logoKey: String
    adminUsername: String
  }

  input CreateUserInput {
    username: String!
    password: String!
    role: String
    schoolId: String
  }

  input UpdateUserInput {
    username: String
    role: String
    password: String
  }

  type CreateSchoolPayload {
    school: School!
    adminUsername: String!
    adminPassword: String!
  }

  type Query {
    schools: [School!]!
    usersBySchool: [User!]!
    studentsBySchool: [Student!]!
  }

  type Mutation {
    createSchool(data: CreateSchoolInput!): CreateSchoolPayload!
    updateSchool(id: String, data: UpdateSchoolInput): School!
    deleteSchool(id: ID!): Boolean!
    createUser(data: CreateUserInput!): User!
    updateUser(id: String!, data: UpdateUserInput!): User!
    deleteUser(id: ID!): Boolean!
    changeUserPassword(id: String!, password: String!): Boolean!
    login(username: String!, password: String!, subdomain: String!): AuthPayload!
    generateAvatarUploadUrl(fileName: String!, mimeType: String!): PresignedUrlResponse!
  }
`;