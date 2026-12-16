/*
    Copyright (c) 2026 LITEMINT LLC

    This file is part of LITEMINT project.
    Licensed under the MIT License.
    Author: Fred Kyung-jin Rezeau (오경진 吳景振) <hello@kyungj.in>
*/

export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
