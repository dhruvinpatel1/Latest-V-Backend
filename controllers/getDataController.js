const Joi = require('joi');
const { diamondNModel} = require("../models/diamondModel");
const { tryCatchFn, httpStatusCodes } = require('./errorController');
const { default: axios } = require('axios');

// all Diamond count
const getdiamonds = tryCatchFn(async (req, res, next) => {
    const { shape, f_price_min, f_price_max, f_carat_min, f_carat_max, f_cut_min, f_cut_max, f_color_min, f_color_max, f_clarity_min, f_clarity_max, f_l_w_ratio_min, f_l_w_ratio_max, f_fluorescence_min, f_fluorescence_max, f_symmerty_min, f_symmerty_max, f_polish_min, f_polish_max, f_table_min, f_table_max, f_depth_min, f_depth_max, origin, lab, sorting_order, sort_by, search_ID, page_offset, limit, defaultFilters } = req.body

    const defaultFiltersSchema = Joi.object({
        f_carat_min: Joi.number().required().strict().min(0),
        f_carat_max: Joi.number().required().strict().min(Joi.ref('f_carat_min')),
        f_depth_min: Joi.number().required().strict().min(0),
        f_depth_max: Joi.number().required().strict().min(Joi.ref('f_depth_min')),
        f_l_w_ratio_min: Joi.number().required().strict().min(0),
        f_l_w_ratio_max: Joi.number().required().strict().min(Joi.ref('f_l_w_ratio_min')),
        f_price_min: Joi.number().required().strict().min(0),
        f_price_max: Joi.number().required().strict().min(Joi.ref('f_price_min')),
        f_table_min: Joi.number().required().strict().min(0),
        f_table_max: Joi.number().required().strict().min(Joi.ref('f_table_min')),
        f_price_min_c: Joi.number().required().strict().min(0),
        f_price_max_c: Joi.number().required().strict().min(Joi.ref('f_price_min_c'))
    }).unknown(true);

    const schema = Joi.object({
        shape: Joi.array().items(Joi.string().valid('Round', 'Princess', 'Cushion', 'Asscher', 'Marquise', 'Oval', 'Radiant', 'Pear', 'Emerald', 'Heart', 'Elongated-Cushion')),
        f_price_min: Joi.number().required().strict().min(0),
        f_price_max: Joi.number().required().strict().min(Joi.ref('f_price_min')),
        f_carat_min: Joi.number().required().strict().min(0),
        f_carat_max: Joi.number().required().strict().min(Joi.ref('f_carat_min')),
        f_cut_min: Joi.number().required().strict().min(0).max(3),
        f_cut_max: Joi.number().required().strict().min(Joi.ref('f_cut_min')).max(4),
        f_color_min: Joi.number().required().strict().min(0).max(6),
        f_color_max: Joi.number().required().strict().min(Joi.ref('f_color_min')).max(7),
        f_clarity_min: Joi.number().required().strict().min(0).max(6),
        f_clarity_max: Joi.number().required().strict().min(Joi.ref('f_clarity_min')).max(7),
        f_l_w_ratio_min: Joi.number().required().strict().min(0),
        f_l_w_ratio_max: Joi.number().required().strict().min(Joi.ref('f_l_w_ratio_min')),
        f_fluorescence_min: Joi.number().required().strict().min(0).max(3),
        f_fluorescence_max: Joi.number().required().strict().min(Joi.ref('f_fluorescence_min')).max(4),
        f_symmerty_min: Joi.number().required().strict().min(0).max(3),
        f_symmerty_max: Joi.number().required().strict().min(Joi.ref('f_symmerty_min')).max(4),
        f_polish_min: Joi.number().required().strict().min(0).max(3),
        f_polish_max: Joi.number().required().strict().min(Joi.ref('f_polish_min')).max(4),
        f_table_min: Joi.number().required().strict().min(0),
        f_table_max: Joi.number().required().strict().min(Joi.ref('f_table_min')),
        f_depth_min: Joi.number().required().strict().min(0),
        f_depth_max: Joi.number().required().strict().min(Joi.ref('f_depth_min')),
        // origin: Joi.string().valid('ALL', 'UK', ''),
        lab: Joi.array().items(Joi.string().valid('GIA', 'IGI', 'HRD')),
        sorting_order: Joi.string().valid('DESC', 'ASC').required(),
        sort_by: Joi.string().valid('price', 'carat', 'color', 'cut', 'clarity').required(),
        search_ID: Joi.string().allow('', null),
        page_offset: Joi.number().required().strict().min(0),
        limit: Joi.number(),
        defaultFilters: defaultFiltersSchema
    }).unknown(true); // Allow extra fields;

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            status: httpStatusCodes.BAD_REQUEST,
            message: error.details[0].message
        });
    }

    const perPage = 20;

    const cut_range = ['Fair', 'Good', 'Very Good', 'Excellent'];
    const cutFilter = cut_range.slice(f_cut_min, f_cut_max)

    //color

    const color_range = ['J', 'I', 'H', 'G', 'F', 'E', 'D'];
    const colorFilter = color_range.slice(f_color_min, f_color_max)

    //clarity

    const clarity_range = ['SI1', 'VS2', 'VS1', 'VVS2', 'VVS1', 'IF', 'FL'];
    const clarityFilter = clarity_range.slice(f_clarity_min, f_clarity_max)

    //fluorescence


    const fluorescence_range = ['Strong', 'Medium', 'Faint', 'None']
    const fluorescenceFilter = fluorescence_range.slice(f_fluorescence_min, f_fluorescence_max)

    //symmerty
    const symmerty_range = ['Fair', 'Good', 'Very Good', 'Excellent'];
    const symmertyFilter = symmerty_range.slice(f_symmerty_min, f_symmerty_max)

    //polish

    const polish_Range = ['Fair', 'Good', 'Very Good', 'Excellent']
    const polishFilter = polish_Range.slice(f_polish_min, f_polish_max)

    const filter_array = ['f_shape', 'f_carat', 'f_price', 'f_cut', 'f_color', 'f_clarity', 'f_lw', 'f_flu', 'f_symm', 'f_polish', 'f_tab', 'f_dep', 'f_lab']
    const filterMap = {
        f_shape: {
            condition: shape && shape.length > 0,
            queryField: 'shape',
            queryValue: { $in: shape }
        },
        f_carat: {
            condition: defaultFilters.f_carat_min != f_carat_min || defaultFilters.f_carat_max != f_carat_max,
            queryField: 'carat',
            queryValue: { $gte: f_carat_min, $lte: f_carat_max }
        },
        f_price: {
            condition: defaultFilters.f_price_min != defaultFilters.f_price_min_c || defaultFilters.f_price_max != defaultFilters.f_price_max_c,
            queryField: 'price',
            queryValue: { $gte: f_price_min, $lte: f_price_max }
        },
        f_lw: {
            condition: defaultFilters.f_l_w_ratio_min != f_l_w_ratio_min || defaultFilters.f_l_w_ratio_max != f_l_w_ratio_max,
            queryField: 'l_w_ratio',
            queryValue: { $gte: f_l_w_ratio_min, $lte: f_l_w_ratio_max }
        },
        f_dep: {
            condition: defaultFilters.f_depth_min != f_depth_min || defaultFilters.f_depth_max != f_depth_max,
            queryField: 'deptPerc',
            queryValue: { $gte: f_depth_min, $lte: f_depth_max }
        },
        f_tab: {
            condition: defaultFilters.f_table_min != f_table_min || defaultFilters.f_table_max != f_table_max,
            queryField: 'tablePerc',
            queryValue: { $gte: f_table_min, $lte: f_table_max }
        },
        f_cut: {
            condition: f_cut_min != 0 || f_cut_max != 4,
            queryField: 'cut',
            queryValue: { $in: cutFilter }
        },
        f_color: {
            condition: f_color_min != 0 || f_color_max != 7,
            queryField: 'color',
            queryValue: { $in: colorFilter }
        },
        f_clarity: {
            condition: f_clarity_min != 0 || f_clarity_max != 7,
            queryField: 'clarity',
            queryValue: { $in: clarityFilter }
        },
        f_flu: {
            condition: f_fluorescence_min != 0 || f_fluorescence_max != 4,
            queryField: 'fluorescence',
            queryValue: { $in: fluorescenceFilter }
        },
        f_symm: {
            condition: f_symmerty_min != 0 || f_symmerty_max != 4,
            queryField: 'symmetry',
            queryValue: { $in: symmertyFilter }
        },
        f_polish: {
            condition: f_polish_min != 0 || f_polish_max != 4,
            queryField: 'polish',
            queryValue: { $in: polishFilter }
        },
        f_lab: {
            condition: lab && lab.length > 0,
            queryField: 'lab',
            queryValue: { $in: lab }
        },
        // f_loc: {
        //     condition: locationFilter,
        //     queryField: 'location',
        //     queryValue: { $in: locationFilter }
        // }
    };

    const createFilter = {};
    for (const element of filter_array) {
        const filter = filterMap[element];
        if (filter && filter.condition) {
            createFilter[filter.queryField] = filter.queryValue;
        }
    }

    const dynamicSortingField = sort_by === "price" ? "price" : sort_by === "carat" ? "carat" : "sortingorder";

    const dynamicSortingOrder = sorting_order === "DESC" ? -1 : 1;

    let pipeline;
    if (search_ID && search_ID !== "") {
        pipeline = [
            {
                $match: {
                    $or: [
                        { "stock_num": search_ID },
                        { "certificate_num": search_ID }
                    ]
                }
            },
            {
                $facet: {
                    data: [{
                        $project: {
                            supplier_net_price: 0,
                            sortingorder: 0,
                            supplier_name: 0,
                            supplier_code: 0,
                            actual_supplier: 0
                        }
                    },],
                    totalRecords: [{ $count: "totalRecords" }]
                }
            }
        ];
    } else {
        pipeline = [
            {
                $match: {
                    ...(createFilter && Object.keys(createFilter).length > 0 ? createFilter : {})
                }
            },
            {
                $facet: {
                    data: [
                        {
                            $addFields: {
                                sortingorder: {
                                    $cond: {
                                        if: {
                                            $or: [
                                                { $eq: [dynamicSortingField, "price"] },
                                                { $eq: [dynamicSortingField, "carat"] }
                                            ]
                                        },
                                        then: 0,
                                        else: {
                                            $indexOfArray: [
                                                sort_by === "color" ? colorFilter :
                                                    sort_by === "cut" ? cutFilter :
                                                        sort_by === "clarity" ? clarityFilter : [],
                                                `$${sort_by}`
                                            ]
                                        },
                                    },
                                },
                            },
                        },
                        {
                            $sort: { [dynamicSortingField]: dynamicSortingOrder, _id: 1 },
                        },
                        {
                            $skip: (page_offset - 1) * perPage,
                        },
                        {
                            $limit: limit || 20,
                        },
                        {
                            $project: {
                                supplier_net_price: 0, // Exclude the supplier_price field from the result
                                sortingorder: 0,
                                supplier_name: 0,
                                supplier_code: 0,
                                actual_supplier: 0,
                                // supplier_sku: 0
                            }
                        },

                    ],
                    totalRecords: [
                        {
                            $count: "totalRecords",
                        },
                    ],
                },
            },
        ];
    }

    const result = await diamondNModel.aggregate(pipeline);
    // console.log("result", result)  
    // const data = result[0].data;
    // const totalRecords = result[0].totalRecords.length > 0 ? result[0].totalRecords[0].totalRecords : 0;

    return res.status(200).json({ success: true, status: httpStatusCodes.OK, message: "Data fetched successfully.", result: result[0] });
});

//Single Diamond
const getsinglediamonds = async (req, res) => {
    try {
        const diamondId = req.query['diamond_id'];

        if (diamondId) {
            const result = await diamondNModel.find({ stockNumber: diamondId }, { supplier_net_price: 0 }, { supplier_name: 0 }, { supplier_code: 0 }, { actual_supplier: 0 });
            if (result.length > 0) {
                return res.status(200).json({ status: httpStatusCodes.OK, success: true, message: "Data fetched successfully.", result: result[0] });
            } else {
                res.json({ status: 404, success: false, message: "Enter valid diamond Id" });
            }

        } else {

            res.status(400).json({ status: 400, success: false, message: "diamondId is required" });
        }
    } catch (error) {

        res.status(500).json({ status: 500, success: false, message: "Internal Server Error" });
    }

}

const API_URL = 'https://development-store-17.myshopify.com/api/2025-01/graphql.json';
const STOREFRONT_ACCESS_TOKEN = '51af15efd62872ba7a16cd3b21e85b7c'

const getBuilderdata = async (req, res) => {
    try {
        const diamondId = req.query['diamond_id'];
        const productId = req.query['product_id'];

        let diamond = null;
        let product = null;

        // Fetch Diamond
        if (diamondId) {
            const result = await diamondNModel.find(
                { stockNumber: diamondId },
                {
                    supplier_net_price: 0,
                    supplier_name: 0,
                    supplier_code: 0,
                    actual_supplier: 0,
                }
            );
            if (result.length > 0) {
                diamond = result[0];
            }
        }

        // Fetch Product from Shopify
        if (productId && productId !== 'null' && productId !== 'undefined') {
            const query = `
        query GetProductVariant($id: ID!) {
          node(id: $id) {
            ... on ProductVariant {
              id
              title
              price {
                amount
                currencyCode
              }
              selectedOptions {
                name
                value
              }
              product {
                id
                title
                description(truncateAt: 10)
                handle
                images(first: 10) {
                  nodes {
                    altText
                    url
                    id
                  }
                }
              }
            }
          }
        }
      `;

            const productResponse = await axios.post(
                API_URL,
                {
                    query,
                    variables: { id: `gid://shopify/ProductVariant/${productId}` },
                },
                {
                    headers: {
                        'X-Shopify-Storefront-Access-Token': "8a3b6bcd012d6ef2712e92849495c497",
                        'Content-Type': 'application/json',
                    }
                }
            );

            product = productResponse?.data?.data?.node || null;
        }

        return res.status(200).json({
            status: 200,
            success: true,
            message: "Data fetched successfully.",
            result: {
                ...(diamond && { diamond }),
                ...(product && { product }),
            },
        });

    } catch (error) {
        console.error("getBuilderdata error:", error);
        res.status(500).json({
            status: 500,
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getCompletedata = async (req, res) => {
    try {
        const diamondId = req.query['diamond_id'];
        const productId = req.query['product_id'];

        let diamond = null;
        let product = null;

        // Fetch Diamond
        if (diamondId) {
            const result = await diamondNModel.find(
                { stockNumber: diamondId },
                {
                    supplier_net_price: 0,
                    supplier_name: 0,
                    supplier_code: 0,
                    actual_supplier: 0,
                }
            );
            if (result.length > 0) {
                diamond = result[0];
            }
        }

        // Fetch Product from Shopify
        if (productId && productId !== 'null' && productId !== 'undefined') {
            const query = `
        query GetProductVariant($id: ID!) {
          node(id: $id) {
            ... on ProductVariant {
              id
              title
              price {
                amount
                currencyCode
              }
              selectedOptions {
                name
                value
              }
              product {
                id
                title
                description(truncateAt: 10)
                handle
                images(first: 10) {
                  nodes {
                    altText
                    url
                    id
                  }
                }
                metafields(identifiers: [
                    { namespace: "custom", key: "style_type" },
                    { namespace: "custom", key: "style" },
                    { namespace: "custom", key: "band_width" }
                    { namespace: "custom", key: "center_stone_setting" }
                ]) {
                    key
                    namespace
                    value
                    type
                }
              }
            }
          }
        }
      `;

            const productResponse = await axios.post(
                API_URL,
                {
                    query,
                    variables: { id: `gid://shopify/ProductVariant/${productId}` },
                },
                {
                    headers: {
                        'X-Shopify-Storefront-Access-Token': "8a3b6bcd012d6ef2712e92849495c497",
                        'Content-Type': 'application/json',
                    }
                }
            );

            product = productResponse?.data?.data?.node || null;
        }

        return res.status(200).json({
            status: 200,
            success: true,
            message: "Data fetched successfully.",
            result: {
                ...(diamond && { diamond }),
                ...(product && { product }),
            },
        });

    } catch (error) {
        console.error("getBuilderdata error:", error);
        res.status(500).json({
            status: 500,
            success: false,
            message: "Internal Server Error",
        });
    }
};

const graphqlClient = async (query, variables = {}) => {
    const API_URL = 'https://development-store-17.myshopify.com/admin/api/2025-01/graphql.json';
    const ACCESS_TOKEN = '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';

    try {
        const response = await axios.post(
            API_URL,
            { query, variables },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': ACCESS_TOKEN,
                },
            }
        );

        if (response.data.errors) {
            console.error('GraphQL Errors:', response.data.errors);
        }
        return response.data.data;
    } catch (error) {
        console.error('Axios Error:', error.response?.data || error.message);
        throw error;
    }
};

// Mutation: Create Product
const CREATE_PRODUCT = `
mutation CreateProduct($input: ProductInput!) {
  productCreate(input: $input) {
    product {
      id
      title
      handle
      status
      resourcePublications(first: 10) {
      nodes {
        publication {
          id
        }
      }
    }
      variants(first: 10) {
        edges {
          node {
            id
            title
            price
            selectedOptions {
              name
              value
            }
          }
        }
      }
    }
    userErrors {
      field
      message
    }
  }
}
`;

// Mutation: Add Media (Images)
const ADD_MEDIA = `
mutation ProductCreateMedia($productId: ID!, $media: [CreateMediaInput!]!) {
  productCreateMedia(productId: $productId, media: $media) {
    media {
      id
      alt
      status
    }
    userErrors {
      field
      message
    }
  }
}
`;

// Mutation: Update Variant Price
const ADD_VARIANT_PRICE = `
mutation productVariantsBulkUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
  productVariantsBulkUpdate(productId: $productId, variants: $variants) {
    product {
      id
    }
    productVariants {
      id
      inventoryItem {
        id
      }
    }
    userErrors {
      field
      message
    }
  }
}
`;

// Mutation: Adjust Inventory
const INVENTORY_ADJUST_QUANTITIES = `
mutation inventoryAdjustQuantities($input: InventoryAdjustQuantitiesInput!) {
  inventoryAdjustQuantities(input: $input) {
    userErrors {
      field
      message
    }
    inventoryAdjustmentGroup {
      createdAt
      reason
      referenceDocumentUri
      changes {
        name
        delta
      }
    }
  }
}
`;


const GET_PUBLICATION_ID = `
query GetPublicationId {
  publications(first: 10) {
    edges {
      node {
        id
        name
      }
    }
  }
}`;
const PUBLISHABLE_PUBLISH = `
      mutation publishablePublish($id: ID!, $input: [PublicationInput!]!) {
        publishablePublish(id: $id, input: $input) {
          publishable {
            availablePublicationsCount {
              count
            }
            resourcePublicationsCount {
              count
            }
          }
          shop {
            publicationCount
          }
          userErrors {
            field
            message
          }
        }
      }`

// Mutation: Update Variant Price
const CHECK_PRODUCT_AVAILABLE = `
query GetProductVariant($id: ID!) {
    productVariant(id: $id) {
      id
      title
      availableForSale
      barcode
      compareAtPrice
      createdAt
      inventoryPolicy
      inventoryQuantity
    }
  }
`;

const addToCart = async (req, res) => {

    try {
        const { productInput, diamond, product } = req.body;

        const createProductResponse = await graphqlClient(CREATE_PRODUCT, {
            input: {
                ...productInput, "collectionsToJoin": [
                    "gid://shopify/Collection/321019543742"
                ]
            }
        });

        if (createProductResponse.productCreate.userErrors.length > 0) {
            return res.status(400).json({ error: createProductResponse.productCreate.userErrors });
        }

        const productId = createProductResponse.productCreate.product.id;
        const variantId = createProductResponse.productCreate.product.variants.edges[0]?.node?.id;

        if (!variantId) {
            return res.status(400).json({ error: "Variant ID not found in product creation response." });
        }

        const mediaResponse = await graphqlClient(ADD_MEDIA, {
            productId: productId,
            media: product.product.images.nodes.map((img) => ({
                alt: img.altText,
                mediaContentType: "IMAGE",
                originalSource: img.url,
            })),
        });

        if (mediaResponse.productCreateMedia.userErrors.length) {
            return res.status(400).json({ error: mediaResponse.productCreateMedia.userErrors });
        }

        // Step 3: Calculate Price & Update Variant Price
        const totalPrice = (parseFloat(diamond.price) + parseFloat(product.price.amount)).toFixed(2);

        const variantPriceUpdate = [{
            id: variantId,
            price: totalPrice,
            inventoryItem: {
                tracked: true
            },
        }];

        const variantPriceResponse = await graphqlClient(ADD_VARIANT_PRICE, {
            productId: productId,
            variants: variantPriceUpdate,
        });

        if (variantPriceResponse.productVariantsBulkUpdate.userErrors.length) {
            return res.status(400).json({ error: variantPriceResponse.productVariantsBulkUpdate.userErrors });
        }

        const inventoryItemId = variantPriceResponse.productVariantsBulkUpdate.productVariants[0]?.inventoryItem?.id;
        if (!inventoryItemId) {
            return res.status(400).json({ error: "Inventory item ID not found in variant update response." });
        }

        // Step 4: Adjust Inventory
        const inventoryResponse = await graphqlClient(INVENTORY_ADJUST_QUANTITIES, {
            input: {
                reason: "correction",
                name: "available",
                changes: [
                    {
                        delta: 1,
                        inventoryItemId: inventoryItemId,
                        locationId: "gid://shopify/Location/78385447102"
                    }
                ]
            }
        });

        if (inventoryResponse.inventoryAdjustQuantities.userErrors.length) {
            return res.status(400).json({ error: inventoryResponse.inventoryAdjustQuantities.userErrors });
        }

        const AllpublishResponse = await graphqlClient(GET_PUBLICATION_ID);

        // Publish the product
        const publishResponse = await graphqlClient(PUBLISHABLE_PUBLISH, {
            "id": productId,
            "input": [
                { "publicationId": "gid://shopify/Publication/158094917822" },
                { "publicationId": "gid://shopify/Publication/158094950590" }
            ]
        });

        if (publishResponse.publishablePublish.userErrors.length) {
            return res.status(400).json({ error: publishResponse.publishablePublish.userErrors });
        }

        // Publish the product
        const AvailableResponse = await graphqlClient(CHECK_PRODUCT_AVAILABLE, {
            "id": variantId
        }, { cache: "no-store" });

        if (AvailableResponse.productVariant.availableForSale) {

            return res.status(200).json({ success: true, productId, variantId });
        }
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = { getdiamonds, getsinglediamonds, getBuilderdata, getCompletedata, addToCart }