const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Adjust the path as necessary

class Book extends Model {}

Book.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Title cannot be empty',
            },
        },
    },
    author: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Author cannot be empty',
            },
        },
    },
    genre: {
        type: DataTypes.STRING,
    },
    first_published: {
        type: DataTypes.INTEGER,
    },
}, {
    sequelize,
    modelName: 'Book',
});

module.exports = Book;