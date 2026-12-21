const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database'); // Adjust the path as necessary

class Patron extends Model {}

Patron.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    first_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'First name cannot be empty',
            },
        },
    },
    last_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Last name cannot be empty',
            },
        },
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Email cannot be empty',
            },
            isEmail: {
                msg: 'Must be a valid email address',
            },
        },
    },
    library_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: {
            msg: 'Library ID must be unique',
        },
        validate: {
            notEmpty: {
                msg: 'Library ID cannot be empty',
            },
        },
    },
    zip_code: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
}, {
    sequelize,
    modelName: 'Patron',
});

module.exports = Patron;