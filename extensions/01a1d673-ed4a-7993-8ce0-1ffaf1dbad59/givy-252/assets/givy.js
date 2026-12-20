/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ 4194:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   v: () => (/* binding */ addDebugLog)
/* harmony export */ });
const addDebugLog = (log, passedElement = null) => {
  window.GIVY_DEBUG = window.GIVY_DEBUG || {};
  window.GIVY_DEBUG.topics = window.GIVY_DEBUG.topics || [];
  if (passedElement === null) {
    window.GIVY_DEBUG.logs = window.GIVY_DEBUG.logs || [];
    window.GIVY_DEBUG.logs.push(log);
  } else {
    let elementLog = null;
    window.GIVY_DEBUG.topics.forEach(currentElementLog => {
      if (currentElementLog.element === passedElement) {
        elementLog = currentElementLog;
      }
    });
    if (elementLog === null) {
      elementLog = {
        element: passedElement,
        logs: []
      };
      window.GIVY_DEBUG.topics.push(elementLog);
    }
    elementLog.logs.push(log);
  }
};

/***/ }),

/***/ 6832:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   $1: () => (/* binding */ doElementsOverlapHorizontally),
/* harmony export */   Bw: () => (/* binding */ isShopifyProductForm),
/* harmony export */   E1: () => (/* binding */ getXthParentElement),
/* harmony export */   Fv: () => (/* binding */ areElementsTouchingHorizontally),
/* harmony export */   I3: () => (/* binding */ getNonInheritedPointerEventsValue),
/* harmony export */   Kk: () => (/* binding */ generateQuerySelectorV2),
/* harmony export */   Of: () => (/* binding */ findClosestInShopifySection),
/* harmony export */   Px: () => (/* binding */ areElementsTouchingVertically),
/* harmony export */   QF: () => (/* binding */ getShopifySection),
/* harmony export */   ZQ: () => (/* binding */ elementNotVisible),
/* harmony export */   fw: () => (/* binding */ hasAncestorWithClass),
/* harmony export */   o2: () => (/* binding */ getNameFromCustomValue),
/* harmony export */   p0: () => (/* binding */ isFocusTrapped),
/* harmony export */   rE: () => (/* binding */ hasAncestorOfTagName),
/* harmony export */   w6: () => (/* binding */ doElementsOverlapVertically)
/* harmony export */ });
/* unused harmony exports elementIsShopifySection, isElementOrDescendent */
const findClosestInShopifySection = (startEl, targetClass) => {
  let returnEl = null;
  let containerEl = startEl;
  do {
    returnEl = containerEl.querySelector(targetClass);
    containerEl = containerEl.parentElement;
  } while (returnEl === null && containerEl !== null && !elementIsShopifySection(containerEl) && containerEl.nodeName !== 'BODY');

  // incase the parent to the target element is a shopify section
  if (returnEl === null && containerEl !== null && containerEl.querySelector(targetClass) !== null) {
    return containerEl.querySelector(targetClass);
  }
  return returnEl;
};
const getShopifySection = startEl => {
  let returnEl = null;
  let containerEl = startEl;
  do {
    if (elementIsShopifySection(containerEl)) {
      returnEl = containerEl;
    }
    containerEl = containerEl.parentElement;
  } while (returnEl === null && containerEl.nodeName !== 'BODY');
  return returnEl;
};
const elementIsShopifySection = el => {
  return el.classList.contains('shopify-section');
};
const isShopifyProductForm = el => {
  return el.action && el.action.indexOf('/cart/add') >= 0;
};
function getXthParentElement(element, x) {
  if (x === 0 || !element.parentElement) {
    return element;
  } else {
    return getXthParentElement(element.parentElement, x - 1);
  }
}
const isElementOrDescendent = (parent, child) => {
  return parent === child || isDescendant(parent, child);
};
const isDescendant = (parent, child) => {
  var node = child.parentNode;
  while (node != null) {
    if (node == parent) {
      return true;
    }
    node = node.parentNode;
  }
  return false;
};
const getNameFromCustomValue = (formElements, customVariantTitle) => {
  let inputName = null;
  for (let i = 0; i < formElements.length; i++) {
    const element = formElements[i];
    if (element.nodeName === 'INPUT' && element.value === customVariantTitle) {
      inputName = element.name;
    }
  }
  return inputName;
};
const areElementsTouchingVertically = (element1, element2) => {
  const rect1 = element1.getBoundingClientRect();
  const rect2 = element2.getBoundingClientRect();
  return !(rect1.bottom < rect2.top || rect1.top > rect2.bottom);
};
const doElementsOverlapHorizontally = (element1, element2) => {
  const rect1 = element1.getBoundingClientRect();
  const rect2 = element2.getBoundingClientRect();
  const leftOverlap = rect1.right > rect2.left && rect1.left < rect2.right;
  const rightOverlap = rect2.right > rect1.left && rect2.left < rect1.right;
  return leftOverlap || rightOverlap;
};
const areElementsTouchingHorizontally = (element1, element2) => {
  const rect1 = element1.getBoundingClientRect();
  const rect2 = element2.getBoundingClientRect();
  return !(rect1.right < rect2.left || rect1.left > rect2.right);
};
const doElementsOverlapVertically = (element1, element2) => {
  const rect1 = element1.getBoundingClientRect();
  const rect2 = element2.getBoundingClientRect();
  const topOverlap = rect1.bottom > rect2.top && rect1.top < rect2.bottom;
  const bottomOverlap = rect2.bottom > rect1.top && rect2.top < rect1.bottom;
  return topOverlap || bottomOverlap;
};
function generateQuerySelectorV2(element, passedContainerElement = null) {
  let containerElement = document.body;
  if (passedContainerElement !== null) {
    containerElement = passedContainerElement;
  }
  function addToSelector(exiting, addition) {
    if (exiting === '') {
      return addition;
    }
    return addition + ' > ' + exiting;
  }

  // Recursive function to build the selector
  function getSelector(el, runningSelector, depth = 0) {
    if (!el || el.nodeType !== 1) return '';
    const parent = el.parentElement;
    if (el.id && typeof el.id === 'string') {
      runningSelector = addToSelector(runningSelector, `[id="${el.id}"]`);
    } else {
      if (parent.querySelectorAll(addToSelector(runningSelector, el.tagName.toLowerCase())).length > 1) {
        const siblings = Array.from(parent.children);
        const sameTagSiblings = siblings.filter(sibling => sibling.tagName === el.tagName);
        const index = sameTagSiblings.indexOf(el) + 1;
        runningSelector = addToSelector(runningSelector, `${el.tagName.toLowerCase()}:nth-of-type(${index})`);
      } else {
        runningSelector = addToSelector(runningSelector, el.tagName.toLowerCase());
      }
    }

    // check if unique
    if (depth > 5 && containerElement.querySelectorAll(runningSelector).length < 2) {
      return runningSelector;
    }

    // Check if we ran out of parents
    if (parent === containerElement) {
      return runningSelector;
    }

    // Prepend the parent's selector
    return getSelector(parent, runningSelector, depth + 1);
  }
  return getSelector(element, '');
}
function elementNotVisible(element) {
  const style = window.getComputedStyle(element);
  return style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0';
}
function isFocusTrapped() {
  const testElement = document.createElement('button');
  testElement.id = 'givy-focus-test-element';
  testElement.style.position = 'absolute';
  testElement.style.display = 'block';
  testElement.style.left = '-9999px'; // Move it out of view
  testElement.tabIndex = 0;
  document.body.appendChild(testElement);
  const initialActiveElement = document.activeElement;
  let focusTrapped = false;

  // Listener to detect focus return to the initial element
  function onFocusReturn(event) {
    if (document.activeElement === initialActiveElement) {
      focusTrapped = true;
    }
  }
  document.body.addEventListener('focusin', onFocusReturn);

  // Focus the test element and check if focus is trapped
  testElement.focus({
    preventScroll: true
  });
  if (document.activeElement !== testElement) {
    focusTrapped = true;
  }

  // Clean up
  document.body.removeChild(testElement);
  document.body.removeEventListener('focusin', onFocusReturn);
  return focusTrapped;
}
function getNonInheritedPointerEventsValue(element) {
  const tempElement = document.createElement('template');
  tempElement.innerHTML = element.outerHTML.trim();
  const subjectElement = tempElement.content.firstElementChild;
  document.body.appendChild(subjectElement);
  const defaultStyle = window.getComputedStyle(subjectElement);
  const pointerEventsValue = defaultStyle.pointerEvents;
  document.body.removeChild(subjectElement);
  return pointerEventsValue;
}
function hasAncestorWithClass(element, className) {
  while (element && element.nodeName !== 'BODY') {
    if (element.classList && element.classList.contains(className)) {
      return true;
    }
    element = element.parentElement;
  }
  return false;
}
function hasAncestorOfTagName(element, nodeName) {
  while (element && element.nodeName !== 'BODY') {
    if (element.nodeName === nodeName.toUpperCase()) {
      return true;
    }
    element = element.parentElement;
  }
  return false;
}

/***/ }),

/***/ 8996:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   D: () => (/* binding */ displayCurrencyMatchesShopCurrency),
/* harmony export */   Tz: () => (/* binding */ baseToDisplayCurrency),
/* harmony export */   fu: () => (/* binding */ convertBaseToDisplayCurrency),
/* harmony export */   jp: () => (/* binding */ formatInShopCurrency),
/* harmony export */   vK: () => (/* binding */ formatInDisplayCurrency)
/* harmony export */ });
const displayCurrencyMatchesShopCurrency = (windowWrapper, settings) => {
  return windowWrapper.getCurrencyCode() === settings.getShopCurrency();
};
const convertBaseToDisplayCurrency = (windowWrapper, newPriceValue) => {
  const newPriceInBaseCurrency = parseFloat(newPriceValue);
  let newPriceInDisplayCurrency = newPriceInBaseCurrency;
  const currencyRate = windowWrapper.getCurrencyRate();
  if (parseFloat(currencyRate) !== 1) {
    newPriceInDisplayCurrency = newPriceInBaseCurrency * currencyRate;
  }
  return newPriceInDisplayCurrency;
};
const formatInDisplayCurrency = (windowWrapper, price) => {
  const activeCurrency = windowWrapper.getCurrencyCode();
  const formatter = Intl.NumberFormat('en-001', {
    style: 'currency',
    currency: activeCurrency
  });
  return formatter.format(price);
};
const formatInShopCurrency = (shopCurrency, price) => {
  const formatter = Intl.NumberFormat('en-001', {
    style: 'currency',
    currency: shopCurrency
  });
  return formatter.format(parseFloat(price));
};
const baseToDisplayCurrency = (windowWrapper, newPriceValue) => {
  const newPriceInDisplayCurrency = convertBaseToDisplayCurrency(windowWrapper, newPriceValue);
  return formatInDisplayCurrency(windowWrapper, newPriceInDisplayCurrency);
};

/***/ }),

/***/ 3627:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  Zm: () => (/* binding */ getApproximateShippingCostForVariantInStorefrontContext),
  x6: () => (/* binding */ getDeliveryOptionsVariantInStorefrontContext),
  I: () => (/* binding */ getProductFromShopifyByIdInStorefrontContext),
  BL: () => (/* binding */ getProductIdFromVariantId),
  zi: () => (/* binding */ getSellingPlanDataForProductInShopContext),
  Yx: () => (/* binding */ getShipToCountries),
  WW: () => (/* binding */ getShopMoneyFormat)
});

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/graphql-client/constants.mjs
const CLIENT = 'GraphQL Client';
const MIN_RETRIES = 0;
const MAX_RETRIES = 3;
const GQL_API_ERROR = "An error occurred while fetching from the API. Review 'graphQLErrors' for details.";
const UNEXPECTED_CONTENT_TYPE_ERROR = 'Response returned unexpected Content-Type:';
const NO_DATA_OR_ERRORS_ERROR = 'An unknown error has occurred. The API did not return a data object or any errors in its response.';
const CONTENT_TYPES = {
    json: 'application/json',
    multipart: 'multipart/mixed',
};
const SDK_VARIANT_HEADER = 'X-SDK-Variant';
const SDK_VERSION_HEADER = 'X-SDK-Version';
const DEFAULT_SDK_VARIANT = 'shopify-graphql-client';
// This is value is replaced with package.json version during rollup build process
const DEFAULT_CLIENT_VERSION = '1.2.1';
const RETRY_WAIT_TIME = 1000;
const RETRIABLE_STATUS_CODES = [429, 503];
const DEFER_OPERATION_REGEX = /@(defer)\b/i;
const NEWLINE_SEPARATOR = '\r\n';
const BOUNDARY_HEADER_REGEX = /boundary="?([^=";]+)"?/i;
const HEADER_SEPARATOR = NEWLINE_SEPARATOR + NEWLINE_SEPARATOR;


//# sourceMappingURL=constants.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/graphql-client/utilities.mjs


function formatErrorMessage(message, client = CLIENT) {
    return message.startsWith(`${client}`) ? message : `${client}: ${message}`;
}
function getErrorMessage(error) {
    return error instanceof Error ? error.message : JSON.stringify(error);
}
function getErrorCause(error) {
    return error instanceof Error && error.cause ? error.cause : undefined;
}
function combineErrors(dataArray) {
    return dataArray.flatMap(({ errors }) => {
        return errors ?? [];
    });
}
function validateRetries({ client, retries, }) {
    if (retries !== undefined &&
        (typeof retries !== 'number' ||
            retries < MIN_RETRIES ||
            retries > MAX_RETRIES)) {
        throw new Error(`${client}: The provided "retries" value (${retries}) is invalid - it cannot be less than ${MIN_RETRIES} or greater than ${MAX_RETRIES}`);
    }
}
function getKeyValueIfValid(key, value) {
    return value &&
        (typeof value !== 'object' ||
            Array.isArray(value) ||
            (typeof value === 'object' && Object.keys(value).length > 0))
        ? { [key]: value }
        : {};
}
function buildDataObjectByPath(path, data) {
    if (path.length === 0) {
        return data;
    }
    const key = path.pop();
    const newData = {
        [key]: data,
    };
    if (path.length === 0) {
        return newData;
    }
    return buildDataObjectByPath(path, newData);
}
function combineObjects(baseObject, newObject) {
    return Object.keys(newObject || {}).reduce((acc, key) => {
        if ((typeof newObject[key] === 'object' || Array.isArray(newObject[key])) &&
            baseObject[key]) {
            acc[key] = combineObjects(baseObject[key], newObject[key]);
            return acc;
        }
        acc[key] = newObject[key];
        return acc;
    }, Array.isArray(baseObject) ? [...baseObject] : { ...baseObject });
}
function buildCombinedDataObject([initialDatum, ...remainingData]) {
    return remainingData.reduce(combineObjects, { ...initialDatum });
}


//# sourceMappingURL=utilities.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/graphql-client/http-fetch.mjs



function generateHttpFetch({ clientLogger, customFetchApi = fetch, client = CLIENT, defaultRetryWaitTime = RETRY_WAIT_TIME, retriableCodes = RETRIABLE_STATUS_CODES, }) {
    const httpFetch = async (requestParams, count, maxRetries) => {
        const nextCount = count + 1;
        const maxTries = maxRetries + 1;
        let response;
        try {
            response = await customFetchApi(...requestParams);
            clientLogger({
                type: 'HTTP-Response',
                content: {
                    requestParams,
                    response,
                },
            });
            if (!response.ok &&
                retriableCodes.includes(response.status) &&
                nextCount <= maxTries) {
                throw new Error();
            }
            return response;
        }
        catch (error) {
            if (nextCount <= maxTries) {
                const retryAfter = response?.headers.get('Retry-After');
                await sleep(retryAfter ? parseInt(retryAfter, 10) : defaultRetryWaitTime);
                clientLogger({
                    type: 'HTTP-Retry',
                    content: {
                        requestParams,
                        lastResponse: response,
                        retryAttempt: count,
                        maxRetries,
                    },
                });
                return httpFetch(requestParams, nextCount, maxRetries);
            }
            throw new Error(formatErrorMessage(`${maxRetries > 0
                ? `Attempted maximum number of ${maxRetries} network retries. Last message - `
                : ''}${getErrorMessage(error)}`, client));
        }
    };
    return httpFetch;
}
async function sleep(waitTime) {
    return new Promise((resolve) => setTimeout(resolve, waitTime));
}


//# sourceMappingURL=http-fetch.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/graphql-client/graphql-client.mjs




function createGraphQLClient({ headers, url, customFetchApi = fetch, retries = 0, logger, }) {
    validateRetries({ client: CLIENT, retries });
    const config = {
        headers,
        url,
        retries,
    };
    const clientLogger = generateClientLogger(logger);
    const httpFetch = generateHttpFetch({
        customFetchApi,
        clientLogger,
        defaultRetryWaitTime: RETRY_WAIT_TIME,
    });
    const fetchFn = generateFetch(httpFetch, config);
    const request = generateRequest(fetchFn);
    const requestStream = generateRequestStream(fetchFn);
    return {
        config,
        fetch: fetchFn,
        request,
        requestStream,
    };
}
function generateClientLogger(logger) {
    return (logContent) => {
        if (logger) {
            logger(logContent);
        }
    };
}
async function processJSONResponse(response) {
    const { errors, data, extensions } = await response.json();
    return {
        ...getKeyValueIfValid('data', data),
        ...getKeyValueIfValid('extensions', extensions),
        headers: response.headers,
        ...(errors || !data
            ? {
                errors: {
                    networkStatusCode: response.status,
                    message: formatErrorMessage(errors ? GQL_API_ERROR : NO_DATA_OR_ERRORS_ERROR),
                    ...getKeyValueIfValid('graphQLErrors', errors),
                    response,
                },
            }
            : {}),
    };
}
function generateFetch(httpFetch, { url, headers, retries }) {
    return async (operation, options = {}) => {
        const { variables, headers: overrideHeaders, url: overrideUrl, retries: overrideRetries, signal, } = options;
        const body = JSON.stringify({
            query: operation,
            variables,
        });
        validateRetries({ client: CLIENT, retries: overrideRetries });
        const flatHeaders = Object.entries({
            ...headers,
            ...overrideHeaders,
        }).reduce((headers, [key, value]) => {
            headers[key] = Array.isArray(value) ? value.join(', ') : value.toString();
            return headers;
        }, {});
        if (!flatHeaders[SDK_VARIANT_HEADER] && !flatHeaders[SDK_VERSION_HEADER]) {
            flatHeaders[SDK_VARIANT_HEADER] = DEFAULT_SDK_VARIANT;
            flatHeaders[SDK_VERSION_HEADER] = DEFAULT_CLIENT_VERSION;
        }
        const fetchParams = [
            overrideUrl ?? url,
            {
                method: 'POST',
                headers: flatHeaders,
                body,
                signal,
            },
        ];
        return httpFetch(fetchParams, 1, overrideRetries ?? retries);
    };
}
function generateRequest(fetchFn) {
    return async (...props) => {
        if (DEFER_OPERATION_REGEX.test(props[0])) {
            throw new Error(formatErrorMessage('This operation will result in a streamable response - use requestStream() instead.'));
        }
        try {
            const response = await fetchFn(...props);
            const { status, statusText } = response;
            const contentType = response.headers.get('content-type') || '';
            if (!response.ok) {
                return {
                    errors: {
                        networkStatusCode: status,
                        message: formatErrorMessage(statusText),
                        response,
                    },
                };
            }
            if (!contentType.includes(CONTENT_TYPES.json)) {
                return {
                    errors: {
                        networkStatusCode: status,
                        message: formatErrorMessage(`${UNEXPECTED_CONTENT_TYPE_ERROR} ${contentType}`),
                        response,
                    },
                };
            }
            return processJSONResponse(response);
        }
        catch (error) {
            return {
                errors: {
                    message: getErrorMessage(error),
                },
            };
        }
    };
}
async function* getStreamBodyIterator(response) {
    const decoder = new TextDecoder();
    // Response body is an async iterator
    if (response.body[Symbol.asyncIterator]) {
        for await (const chunk of response.body) {
            yield decoder.decode(chunk);
        }
    }
    else {
        const reader = response.body.getReader();
        let readResult;
        try {
            while (!(readResult = await reader.read()).done) {
                yield decoder.decode(readResult.value);
            }
        }
        finally {
            reader.cancel();
        }
    }
}
function readStreamChunk(streamBodyIterator, boundary) {
    return {
        async *[Symbol.asyncIterator]() {
            try {
                let buffer = '';
                for await (const textChunk of streamBodyIterator) {
                    buffer += textChunk;
                    if (buffer.indexOf(boundary) > -1) {
                        const lastBoundaryIndex = buffer.lastIndexOf(boundary);
                        const fullResponses = buffer.slice(0, lastBoundaryIndex);
                        const chunkBodies = fullResponses
                            .split(boundary)
                            .filter((chunk) => chunk.trim().length > 0)
                            .map((chunk) => {
                            const body = chunk
                                .slice(chunk.indexOf(HEADER_SEPARATOR) + HEADER_SEPARATOR.length)
                                .trim();
                            return body;
                        });
                        if (chunkBodies.length > 0) {
                            yield chunkBodies;
                        }
                        buffer = buffer.slice(lastBoundaryIndex + boundary.length);
                        if (buffer.trim() === `--`) {
                            buffer = '';
                        }
                    }
                }
            }
            catch (error) {
                throw new Error(`Error occured while processing stream payload - ${getErrorMessage(error)}`);
            }
        },
    };
}
function createJsonResponseAsyncIterator(response) {
    return {
        async *[Symbol.asyncIterator]() {
            const processedResponse = await processJSONResponse(response);
            yield {
                ...processedResponse,
                hasNext: false,
            };
        },
    };
}
function getResponseDataFromChunkBodies(chunkBodies) {
    return chunkBodies
        .map((value) => {
        try {
            return JSON.parse(value);
        }
        catch (error) {
            throw new Error(`Error in parsing multipart response - ${getErrorMessage(error)}`);
        }
    })
        .map((payload) => {
        const { data, incremental, hasNext, extensions, errors } = payload;
        // initial data chunk
        if (!incremental) {
            return {
                data: data || {},
                ...getKeyValueIfValid('errors', errors),
                ...getKeyValueIfValid('extensions', extensions),
                hasNext,
            };
        }
        // subsequent data chunks
        const incrementalArray = incremental.map(({ data, path, errors }) => {
            return {
                data: data && path ? buildDataObjectByPath(path, data) : {},
                ...getKeyValueIfValid('errors', errors),
            };
        });
        return {
            data: incrementalArray.length === 1
                ? incrementalArray[0].data
                : buildCombinedDataObject([
                    ...incrementalArray.map(({ data }) => data),
                ]),
            ...getKeyValueIfValid('errors', combineErrors(incrementalArray)),
            hasNext,
        };
    });
}
function validateResponseData(responseErrors, combinedData) {
    if (responseErrors.length > 0) {
        throw new Error(GQL_API_ERROR, {
            cause: {
                graphQLErrors: responseErrors,
            },
        });
    }
    if (Object.keys(combinedData).length === 0) {
        throw new Error(NO_DATA_OR_ERRORS_ERROR);
    }
}
function createMultipartResponseAsyncInterator(response, responseContentType) {
    const boundaryHeader = (responseContentType ?? '').match(BOUNDARY_HEADER_REGEX);
    const boundary = `--${boundaryHeader ? boundaryHeader[1] : '-'}`;
    if (!response.body?.getReader &&
        !response.body[Symbol.asyncIterator]) {
        throw new Error('API multipart response did not return an iterable body', {
            cause: response,
        });
    }
    const streamBodyIterator = getStreamBodyIterator(response);
    let combinedData = {};
    let responseExtensions;
    return {
        async *[Symbol.asyncIterator]() {
            try {
                let streamHasNext = true;
                for await (const chunkBodies of readStreamChunk(streamBodyIterator, boundary)) {
                    const responseData = getResponseDataFromChunkBodies(chunkBodies);
                    responseExtensions =
                        responseData.find((datum) => datum.extensions)?.extensions ??
                            responseExtensions;
                    const responseErrors = combineErrors(responseData);
                    combinedData = buildCombinedDataObject([
                        combinedData,
                        ...responseData.map(({ data }) => data),
                    ]);
                    streamHasNext = responseData.slice(-1)[0].hasNext;
                    validateResponseData(responseErrors, combinedData);
                    yield {
                        ...getKeyValueIfValid('data', combinedData),
                        ...getKeyValueIfValid('extensions', responseExtensions),
                        hasNext: streamHasNext,
                    };
                }
                if (streamHasNext) {
                    throw new Error(`Response stream terminated unexpectedly`);
                }
            }
            catch (error) {
                const cause = getErrorCause(error);
                yield {
                    ...getKeyValueIfValid('data', combinedData),
                    ...getKeyValueIfValid('extensions', responseExtensions),
                    errors: {
                        message: formatErrorMessage(getErrorMessage(error)),
                        networkStatusCode: response.status,
                        ...getKeyValueIfValid('graphQLErrors', cause?.graphQLErrors),
                        response,
                    },
                    hasNext: false,
                };
            }
        },
    };
}
function generateRequestStream(fetchFn) {
    return async (...props) => {
        if (!DEFER_OPERATION_REGEX.test(props[0])) {
            throw new Error(formatErrorMessage('This operation does not result in a streamable response - use request() instead.'));
        }
        try {
            const response = await fetchFn(...props);
            const { statusText } = response;
            if (!response.ok) {
                throw new Error(statusText, { cause: response });
            }
            const responseContentType = response.headers.get('content-type') || '';
            switch (true) {
                case responseContentType.includes(CONTENT_TYPES.json):
                    return createJsonResponseAsyncIterator(response);
                case responseContentType.includes(CONTENT_TYPES.multipart):
                    return createMultipartResponseAsyncInterator(response, responseContentType);
                default:
                    throw new Error(`${UNEXPECTED_CONTENT_TYPE_ERROR} ${responseContentType}`, { cause: response });
            }
        }
        catch (error) {
            return {
                async *[Symbol.asyncIterator]() {
                    const response = getErrorCause(error);
                    yield {
                        errors: {
                            message: formatErrorMessage(getErrorMessage(error)),
                            ...getKeyValueIfValid('networkStatusCode', response?.status),
                            ...getKeyValueIfValid('response', response),
                        },
                        hasNext: false,
                    };
                },
            };
        }
    };
}


//# sourceMappingURL=graphql-client.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/api-client-utilities/validations.mjs
function validateDomainAndGetStoreUrl({ client, storeDomain, }) {
    try {
        if (!storeDomain || typeof storeDomain !== 'string') {
            throw new Error();
        }
        const trimmedDomain = storeDomain.trim();
        const protocolUrl = trimmedDomain.match(/^https?:/)
            ? trimmedDomain
            : `https://${trimmedDomain}`;
        const url = new URL(protocolUrl);
        url.protocol = 'https';
        return url.origin;
    }
    catch (error) {
        throw new Error(`${client}: a valid store domain ("${storeDomain}") must be provided`, { cause: error });
    }
}
function validateApiVersion({ client, currentSupportedApiVersions, apiVersion, logger, }) {
    const versionError = `${client}: the provided apiVersion ("${apiVersion}")`;
    const supportedVersion = `Currently supported API versions: ${currentSupportedApiVersions.join(', ')}`;
    if (!apiVersion || typeof apiVersion !== 'string') {
        throw new Error(`${versionError} is invalid. ${supportedVersion}`);
    }
    const trimmedApiVersion = apiVersion.trim();
    if (!currentSupportedApiVersions.includes(trimmedApiVersion)) {
        if (logger) {
            logger({
                type: 'Unsupported_Api_Version',
                content: {
                    apiVersion,
                    supportedApiVersions: currentSupportedApiVersions,
                },
            });
        }
        else {
            console.warn(`${versionError} is likely deprecated or not supported. ${supportedVersion}`);
        }
    }
}


//# sourceMappingURL=validations.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/api-client-utilities/api-versions.mjs
function getQuarterMonth(quarter) {
    const month = quarter * 3 - 2;
    return month === 10 ? month : `0${month}`;
}
function getPrevousVersion(year, quarter, nQuarter) {
    const versionQuarter = quarter - nQuarter;
    if (versionQuarter <= 0) {
        return `${year - 1}-${getQuarterMonth(versionQuarter + 4)}`;
    }
    return `${year}-${getQuarterMonth(versionQuarter)}`;
}
function getCurrentApiVersion() {
    const date = new Date();
    const month = date.getUTCMonth();
    const year = date.getUTCFullYear();
    const quarter = Math.floor(month / 3 + 1);
    return {
        year,
        quarter,
        version: `${year}-${getQuarterMonth(quarter)}`,
    };
}
function getCurrentSupportedApiVersions() {
    const { year, quarter, version: currentVersion } = getCurrentApiVersion();
    const nextVersion = quarter === 4
        ? `${year + 1}-01`
        : `${year}-${getQuarterMonth(quarter + 1)}`;
    return [
        getPrevousVersion(year, quarter, 3),
        getPrevousVersion(year, quarter, 2),
        getPrevousVersion(year, quarter, 1),
        currentVersion,
        nextVersion,
        'unstable',
    ];
}


//# sourceMappingURL=api-versions.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/api-client-utilities/utilities.mjs
function generateGetHeaders(config) {
    return (customHeaders) => {
        return { ...(customHeaders ?? {}), ...config.headers };
    };
}
function generateGetGQLClientParams({ getHeaders, getApiUrl }) {
    return (operation, options) => {
        const props = [operation];
        if (options && Object.keys(options).length > 0) {
            const { variables, apiVersion: propApiVersion, headers, retries } = options;
            props.push({
                ...(variables ? { variables } : {}),
                ...(headers ? { headers: getHeaders(headers) } : {}),
                ...(propApiVersion ? { url: getApiUrl(propApiVersion) } : {}),
                ...(retries ? { retries } : {}),
            });
        }
        return props;
    };
}


//# sourceMappingURL=utilities.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/graphql-client/dist/index.mjs






//# sourceMappingURL=index.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/storefront-api-client/dist/constants.mjs
const DEFAULT_CONTENT_TYPE = 'application/json';
const constants_DEFAULT_SDK_VARIANT = 'storefront-api-client';
// This is value is replaced with package.json version during rollup build process
const constants_DEFAULT_CLIENT_VERSION = '1.0.3';
const PUBLIC_ACCESS_TOKEN_HEADER = 'X-Shopify-Storefront-Access-Token';
const PRIVATE_ACCESS_TOKEN_HEADER = 'Shopify-Storefront-Private-Token';
const constants_SDK_VARIANT_HEADER = 'X-SDK-Variant';
const constants_SDK_VERSION_HEADER = 'X-SDK-Version';
const SDK_VARIANT_SOURCE_HEADER = 'X-SDK-Variant-Source';
const constants_CLIENT = 'Storefront API Client';


//# sourceMappingURL=constants.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/storefront-api-client/dist/validations.mjs


function validatePrivateAccessTokenUsage(privateAccessToken) {
    if (privateAccessToken && typeof window !== 'undefined') {
        throw new Error(`${constants_CLIENT}: private access tokens and headers should only be used in a server-to-server implementation. Use the public API access token in nonserver environments.`);
    }
}
function validateRequiredAccessTokens(publicAccessToken, privateAccessToken) {
    if (!publicAccessToken && !privateAccessToken) {
        throw new Error(`${constants_CLIENT}: a public or private access token must be provided`);
    }
    if (publicAccessToken && privateAccessToken) {
        throw new Error(`${constants_CLIENT}: only provide either a public or private access token`);
    }
}


//# sourceMappingURL=validations.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/storefront-api-client/dist/storefront-api-client.mjs




function createStorefrontApiClient({ storeDomain, apiVersion, publicAccessToken, privateAccessToken, clientName, retries = 0, customFetchApi, logger, }) {
    const currentSupportedApiVersions = getCurrentSupportedApiVersions();
    const storeUrl = validateDomainAndGetStoreUrl({
        client: constants_CLIENT,
        storeDomain,
    });
    const baseApiVersionValidationParams = {
        client: constants_CLIENT,
        currentSupportedApiVersions,
        logger,
    };
    validateApiVersion({ ...baseApiVersionValidationParams, apiVersion });
    validateRequiredAccessTokens(publicAccessToken, privateAccessToken);
    validatePrivateAccessTokenUsage(privateAccessToken);
    const apiUrlFormatter = generateApiUrlFormatter(storeUrl, apiVersion, baseApiVersionValidationParams);
    const config = {
        storeDomain: storeUrl,
        apiVersion,
        ...(publicAccessToken
            ? { publicAccessToken }
            : {
                privateAccessToken: privateAccessToken,
            }),
        headers: {
            'Content-Type': DEFAULT_CONTENT_TYPE,
            Accept: DEFAULT_CONTENT_TYPE,
            [constants_SDK_VARIANT_HEADER]: constants_DEFAULT_SDK_VARIANT,
            [constants_SDK_VERSION_HEADER]: constants_DEFAULT_CLIENT_VERSION,
            ...(clientName ? { [SDK_VARIANT_SOURCE_HEADER]: clientName } : {}),
            ...(publicAccessToken
                ? { [PUBLIC_ACCESS_TOKEN_HEADER]: publicAccessToken }
                : { [PRIVATE_ACCESS_TOKEN_HEADER]: privateAccessToken }),
        },
        apiUrl: apiUrlFormatter(),
        clientName,
    };
    const graphqlClient = createGraphQLClient({
        headers: config.headers,
        url: config.apiUrl,
        retries,
        customFetchApi,
        logger,
    });
    const getHeaders = generateGetHeaders(config);
    const getApiUrl = generateGetApiUrl(config, apiUrlFormatter);
    const getGQLClientParams = generateGetGQLClientParams({
        getHeaders,
        getApiUrl,
    });
    const client = {
        config,
        getHeaders,
        getApiUrl,
        fetch: (...props) => {
            return graphqlClient.fetch(...getGQLClientParams(...props));
        },
        request: (...props) => {
            return graphqlClient.request(...getGQLClientParams(...props));
        },
        requestStream: (...props) => {
            return graphqlClient.requestStream(...getGQLClientParams(...props));
        },
    };
    return Object.freeze(client);
}
function generateApiUrlFormatter(storeUrl, defaultApiVersion, baseApiVersionValidationParams) {
    return (apiVersion) => {
        if (apiVersion) {
            validateApiVersion({
                ...baseApiVersionValidationParams,
                apiVersion,
            });
        }
        const urlApiVersion = (apiVersion ?? defaultApiVersion).trim();
        return `${storeUrl}/api/${urlApiVersion}/graphql.json`;
    };
}
function generateGetApiUrl(config, apiUrlFormatter) {
    return (propApiVersion) => {
        return propApiVersion ? apiUrlFormatter(propApiVersion) : config.apiUrl;
    };
}


//# sourceMappingURL=storefront-api-client.mjs.map

;// CONCATENATED MODULE: ../../node_modules/@shopify/storefront-api-client/dist/index.mjs

//# sourceMappingURL=index.mjs.map

// EXTERNAL MODULE: ./src/helpers/shopifyStorefrontIdHelper.js
var shopifyStorefrontIdHelper = __webpack_require__(1908);
;// CONCATENATED MODULE: ./src/helpers/deliveryGroupHelpers.js
// Shopify keeps everything that ships in one delivery group, even across shipping profiles and
// locations (those get one combined rate). Recurring subscription deliveries get their own
// SUBSCRIPTION group, priced from the first delivery in the ONE_TIME_PURCHASE group, and items that
// don't ship get a group without a SHIPPING option. More than one shippable group has not been seen,
// it is treated as no rates rather than guessing how it is charged.

const isShippingOption = option => option.deliveryMethodType === 'SHIPPING';
function getShippableDeliveryGroup(deliveryGroupEdges) {
  const shippableGroups = (deliveryGroupEdges || []).map(edge => edge.node).filter(group => group && group.groupType !== 'SUBSCRIPTION' && (group.deliveryOptions || []).some(isShippingOption));
  return shippableGroups.length === 1 ? shippableGroups[0] : null;
}

// estimate for the redemption link flow, the cheapest shipping option's amount as Shopify formats it
function getLowestShippingCostFromDeliveryGroups(deliveryGroupEdges) {
  const shippableGroup = getShippableDeliveryGroup(deliveryGroupEdges);
  if (shippableGroup === null) {
    return null;
  }
  const shippingOptions = shippableGroup.deliveryOptions.filter(isShippingOption);
  shippingOptions.sort((a, b) => parseFloat(a.estimatedCost.amount) - parseFloat(b.estimatedCost.amount));
  return shippingOptions[0].estimatedCost.amount;
}

// options for the ship to recipient flow
function getDeliveryOptionsFromDeliveryGroups(deliveryGroupEdges) {
  const shippableGroup = getShippableDeliveryGroup(deliveryGroupEdges);
  if (shippableGroup === null) {
    return [];
  }
  return shippableGroup.deliveryOptions.filter(isShippingOption);
}
;// CONCATENATED MODULE: ./src/helpers/shopifyStorefrontApiHelpers.js



const STOREFRONT_API_VERSION = '2026-07';
async function getProductFromShopifyByIdInStorefrontContext(windowWrapper, productId) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: window.GIVY.config.accessToken
  });
  const getVariantQuery = `query getTranslatedProduct @inContext(country: ${windowWrapper.getCountry()}, language: ${windowWrapper.getLanguageFromLocale().toUpperCase()}) {
        product(id: "gid://shopify/Product/${productId}") {
            id
            title
            requiresSellingPlan
            vendor
            tags
            productType
            handle
            collections(first: 100) {
                edges {
                    node {
                        id
                    }
                }
            }
            variants(first: 100) {
                edges {
                    node {
                        id
                        availableForSale
                        currentlyNotInStock
                        price {
                            amount
                        }
                        title
                        image {
                            url
                        }
                        selectedOptions {
                            name
                        }
                        requiresShipping
                        sellingPlanAllocations(first: 100) {
                            edges {
                                node {
                                    priceAdjustments {
                                        price {
                                            amount
                                        }
                                    }
                                    sellingPlan {
                                        id
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }`;
  const {
    data,
    errors,
    extensions
  } = await client.request(getVariantQuery);
  if (data.product) {
    return data.product;
  }
  return null;
}
async function getSellingPlanDataForProductInShopContext(windowWrapper, productId) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: window.GIVY.config.accessToken
  });
  const getSellingPlanDataQuery = `query getSellingPlanDataForProduct {
        product(id: "gid://shopify/Product/${productId}") {
            sellingPlanGroups(first:10) {
                edges {
                    node {
                        appName
                        name
                        sellingPlans(first: 10) {
                            edges {
                                node {
                                    id
                                    name
                                    description
                                    recurringDeliveries
                                    billingPolicy {
                                        __typename
                                        ... on SellingPlanRecurringBillingPolicy {
                                            interval
                                            intervalCount
                                        }
                                    }
                                    deliveryPolicy {
                                        __typename
                                            ... on SellingPlanRecurringDeliveryPolicy {
                                                interval
                                                intervalCount
                                        }
                                    }
                                    priceAdjustments {
                                        orderCount
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }`;
  const {
    data,
    errors,
    extensions
  } = await client.request(getSellingPlanDataQuery);
  if (data.product) {
    return data.product;
  }
  return null;
}
async function getProductIdFromVariantId(windowWrapper, variantId) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: window.GIVY.config.accessToken
  });
  const getVariantQuery = `{
        node(id: "${btoa(`gid://shopify/ProductVariant/${variantId}`)}") {
            ... on ProductVariant {
                product {
                    id
                }
            }
        }
    }`;
  const {
    data,
    errors,
    extensions
  } = await client.request(getVariantQuery);
  let productId = null;
  if (data.node) {
    productId = data.node.product.id;
  }
  return productId;
}
async function getShopMoneyFormat(windowWrapper, settings) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: settings.getStorefrontAccessToken()
  });
  const shopMoneyFormatQuery = `
        query {
            shop {
                moneyFormat
            }
        }
    `;
  const {
    data,
    errors,
    extensions
  } = await client.request(shopMoneyFormatQuery);
  if (data.shop && data.shop.moneyFormat) {
    return data.shop.moneyFormat;
  }
  return null;
}
async function getShipToCountries(windowWrapper, settings) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: settings.getStorefrontAccessToken()
  });
  const shipToCountriesQuery = `
        query {
            shop {
                shipsToCountries
            }
        }
    `;
  const {
    data,
    errors,
    extensions
  } = await client.request(shipToCountriesQuery);
  let shipToCountriesResponse = [];
  if (data.shop && data.shop.shipsToCountries) {
    shipToCountriesResponse = data.shop.shipsToCountries;
  }
  return shipToCountriesResponse;
}
async function getApproximateShippingCostForVariantInStorefrontContext(windowWrapper, settings, variantId, selectedSellingPlanId, country, provinceState, zip = null) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: settings.getStorefrontAccessToken()
  });
  const createCartMutation = `
        mutation cartCreate($input: CartInput!) @inContext(country: ${windowWrapper.getCountry()}) {
            cartCreate(input: $input) {
                cart {
                    id
                    ... DeliveryGroups @defer
                }
                userErrors {
                    field
                    message
                }
            }
        }

        fragment DeliveryGroups on Cart {
            deliveryGroups(first: 10, withCarrierRates: true) {
                edges {
                    node {
                        id
                        groupType
                        deliveryOptions {
                            deliveryMethodType
                            estimatedCost {
                                amount
                                currencyCode
                            }
                        }
                    }
                }
            }
        }

    `;
  const quantityToGetShippingCostPerItem = 1;
  const line = {
    quantity: quantityToGetShippingCostPerItem,
    merchandiseId: `gid://shopify/ProductVariant/${variantId}`
  };
  if (selectedSellingPlanId !== '') {
    line.sellingPlanId = (0,shopifyStorefrontIdHelper/* shopifyIntSellingPlanIdToString */.yM)(selectedSellingPlanId);
  }
  const deliveryAddress = {
    country: country,
    province: provinceState
  };
  if (zip) {
    deliveryAddress.zip = zip;
  }
  const responseStream = await client.requestStream(createCartMutation, {
    variables: {
      input: {
        lines: [line],
        buyerIdentity: {
          deliveryAddressPreferences: [{
            deliveryAddress: deliveryAddress
          }]
        }
      }
    }
  });
  let shippingCostPerItemResponse = null;
  for await (const response of responseStream) {
    const {
      data,
      errors,
      extensions,
      hasNext
    } = response;
    if (data.cartCreate && data.cartCreate.cart && data.cartCreate.cart) {
      const cart = data.cartCreate.cart;
      if (cart.deliveryGroups && cart.deliveryGroups.edges) {
        const lowestShippingCost = getLowestShippingCostFromDeliveryGroups(cart.deliveryGroups.edges);
        if (lowestShippingCost !== null) {
          shippingCostPerItemResponse = lowestShippingCost;
        }
      }
    }
  }
  return shippingCostPerItemResponse;
}
async function getDeliveryOptionsVariantInStorefrontContext(windowWrapper, settings, variantId, address, country, provinceState, zip) {
  const client = createStorefrontApiClient({
    storeDomain: windowWrapper.getShopifyDomain(),
    apiVersion: STOREFRONT_API_VERSION,
    publicAccessToken: settings.getStorefrontAccessToken()
  });
  const createCartMutation = `
        mutation cartCreate($input: CartInput!) @inContext(country: ${windowWrapper.getCountry()}) {
            cartCreate(input: $input) {
                cart {
                    id
                    ... DeliveryGroups @defer
                }
                userErrors {
                    field
                    message
                }
            }
        }

        fragment DeliveryGroups on Cart {
            deliveryGroups(first: 10, withCarrierRates: true) {
                edges {
                    node {
                        id
                        groupType
                        deliveryOptions {
                            deliveryMethodType
                            title
                            code
                            estimatedCost {
                                amount
                                currencyCode
                            }
                        }
                    }
                }
            }
        }

    `;
  const quantityToGetShippingCostPerItem = 1;
  const line = {
    quantity: quantityToGetShippingCostPerItem,
    merchandiseId: `gid://shopify/ProductVariant/${variantId}`
  };
  const deliveryAddress = {
    address1: address,
    country: country,
    province: provinceState,
    zip: zip
  };
  const responseStream = await client.requestStream(createCartMutation, {
    variables: {
      input: {
        lines: [line],
        buyerIdentity: {
          deliveryAddressPreferences: [{
            deliveryAddress: deliveryAddress
          }]
        }
      }
    }
  });
  let deliveryOptions = [];
  for await (const response of responseStream) {
    const {
      data,
      errors,
      extensions,
      hasNext
    } = response;
    if (data.cartCreate && data.cartCreate.cart && data.cartCreate.cart) {
      const cart = data.cartCreate.cart;
      if (cart.deliveryGroups && cart.deliveryGroups.edges) {
        // these amounts are in the storefront currency
        const filteredOptions = getDeliveryOptionsFromDeliveryGroups(cart.deliveryGroups.edges);
        if (filteredOptions.length > 0) {
          deliveryOptions = filteredOptions;
        }
      }
    }
  }
  return deliveryOptions;
}

/***/ }),

/***/ 1908:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   k_: () => (/* binding */ ensureIntegerOrEmptyString),
/* harmony export */   mx: () => (/* binding */ shopifyStringIdToInt),
/* harmony export */   yM: () => (/* binding */ shopifyIntSellingPlanIdToString)
/* harmony export */ });
const ensureIntegerOrEmptyString = value => {
  const num = parseInt(value, 10);
  return isNaN(num) ? '' : num;
};
const shopifyStringIdToInt = stringId => {
  const productIdParts = stringId.split("/");
  if (productIdParts.length > 0) {
    return parseInt(productIdParts[productIdParts.length - 1]);
  }
  return null;
};
const shopifyIntSellingPlanIdToString = intId => {
  return `gid://shopify/SellingPlan/${intId}`;
};

/***/ }),

/***/ 393:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Z: () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (() => {
  const events = {};
  return {
    on: (eventName, listener) => {
      if (!events[eventName]) {
        events[eventName] = [];
      }
      events[eventName].push(listener);
    },
    remove: (eventName, listener) => {
      if (events[eventName]) {
        events[eventName] = events[eventName].filter(fn => fn !== listener);
      }
    },
    emit: async (eventName, ...args) => {
      if (events[eventName]) {
        for (const listener of events[eventName]) {
          await listener(...args);
        }
      }
    }
  };
});

/***/ }),

/***/ 3426:
/***/ ((__unused_webpack_module, exports) => {

"use strict";
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var l=Symbol.for("react.element"),n=Symbol.for("react.portal"),p=Symbol.for("react.fragment"),q=Symbol.for("react.strict_mode"),r=Symbol.for("react.profiler"),t=Symbol.for("react.provider"),u=Symbol.for("react.context"),v=Symbol.for("react.forward_ref"),w=Symbol.for("react.suspense"),x=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),z=Symbol.iterator;function A(a){if(null===a||"object"!==typeof a)return null;a=z&&a[z]||a["@@iterator"];return"function"===typeof a?a:null}
var B={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},C=Object.assign,D={};function E(a,b,e){this.props=a;this.context=b;this.refs=D;this.updater=e||B}E.prototype.isReactComponent={};
E.prototype.setState=function(a,b){if("object"!==typeof a&&"function"!==typeof a&&null!=a)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,a,b,"setState")};E.prototype.forceUpdate=function(a){this.updater.enqueueForceUpdate(this,a,"forceUpdate")};function F(){}F.prototype=E.prototype;function G(a,b,e){this.props=a;this.context=b;this.refs=D;this.updater=e||B}var H=G.prototype=new F;
H.constructor=G;C(H,E.prototype);H.isPureReactComponent=!0;var I=Array.isArray,J=Object.prototype.hasOwnProperty,K={current:null},L={key:!0,ref:!0,__self:!0,__source:!0};
function M(a,b,e){var d,c={},k=null,h=null;if(null!=b)for(d in void 0!==b.ref&&(h=b.ref),void 0!==b.key&&(k=""+b.key),b)J.call(b,d)&&!L.hasOwnProperty(d)&&(c[d]=b[d]);var g=arguments.length-2;if(1===g)c.children=e;else if(1<g){for(var f=Array(g),m=0;m<g;m++)f[m]=arguments[m+2];c.children=f}if(a&&a.defaultProps)for(d in g=a.defaultProps,g)void 0===c[d]&&(c[d]=g[d]);return{$$typeof:l,type:a,key:k,ref:h,props:c,_owner:K.current}}
function N(a,b){return{$$typeof:l,type:a.type,key:b,ref:a.ref,props:a.props,_owner:a._owner}}function O(a){return"object"===typeof a&&null!==a&&a.$$typeof===l}function escape(a){var b={"=":"=0",":":"=2"};return"$"+a.replace(/[=:]/g,function(a){return b[a]})}var P=/\/+/g;function Q(a,b){return"object"===typeof a&&null!==a&&null!=a.key?escape(""+a.key):b.toString(36)}
function R(a,b,e,d,c){var k=typeof a;if("undefined"===k||"boolean"===k)a=null;var h=!1;if(null===a)h=!0;else switch(k){case "string":case "number":h=!0;break;case "object":switch(a.$$typeof){case l:case n:h=!0}}if(h)return h=a,c=c(h),a=""===d?"."+Q(h,0):d,I(c)?(e="",null!=a&&(e=a.replace(P,"$&/")+"/"),R(c,b,e,"",function(a){return a})):null!=c&&(O(c)&&(c=N(c,e+(!c.key||h&&h.key===c.key?"":(""+c.key).replace(P,"$&/")+"/")+a)),b.push(c)),1;h=0;d=""===d?".":d+":";if(I(a))for(var g=0;g<a.length;g++){k=
a[g];var f=d+Q(k,g);h+=R(k,b,e,f,c)}else if(f=A(a),"function"===typeof f)for(a=f.call(a),g=0;!(k=a.next()).done;)k=k.value,f=d+Q(k,g++),h+=R(k,b,e,f,c);else if("object"===k)throw b=String(a),Error("Objects are not valid as a React child (found: "+("[object Object]"===b?"object with keys {"+Object.keys(a).join(", ")+"}":b)+"). If you meant to render a collection of children, use an array instead.");return h}
function S(a,b,e){if(null==a)return a;var d=[],c=0;R(a,d,"","",function(a){return b.call(e,a,c++)});return d}function T(a){if(-1===a._status){var b=a._result;b=b();b.then(function(b){if(0===a._status||-1===a._status)a._status=1,a._result=b},function(b){if(0===a._status||-1===a._status)a._status=2,a._result=b});-1===a._status&&(a._status=0,a._result=b)}if(1===a._status)return a._result.default;throw a._result;}
var U={current:null},V={transition:null},W={ReactCurrentDispatcher:U,ReactCurrentBatchConfig:V,ReactCurrentOwner:K};exports.Children={map:S,forEach:function(a,b,e){S(a,function(){b.apply(this,arguments)},e)},count:function(a){var b=0;S(a,function(){b++});return b},toArray:function(a){return S(a,function(a){return a})||[]},only:function(a){if(!O(a))throw Error("React.Children.only expected to receive a single React element child.");return a}};exports.Component=E;exports.Fragment=p;
exports.Profiler=r;exports.PureComponent=G;exports.StrictMode=q;exports.Suspense=w;exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=W;
exports.cloneElement=function(a,b,e){if(null===a||void 0===a)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+a+".");var d=C({},a.props),c=a.key,k=a.ref,h=a._owner;if(null!=b){void 0!==b.ref&&(k=b.ref,h=K.current);void 0!==b.key&&(c=""+b.key);if(a.type&&a.type.defaultProps)var g=a.type.defaultProps;for(f in b)J.call(b,f)&&!L.hasOwnProperty(f)&&(d[f]=void 0===b[f]&&void 0!==g?g[f]:b[f])}var f=arguments.length-2;if(1===f)d.children=e;else if(1<f){g=Array(f);
for(var m=0;m<f;m++)g[m]=arguments[m+2];d.children=g}return{$$typeof:l,type:a.type,key:c,ref:k,props:d,_owner:h}};exports.createContext=function(a){a={$$typeof:u,_currentValue:a,_currentValue2:a,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null};a.Provider={$$typeof:t,_context:a};return a.Consumer=a};exports.createElement=M;exports.createFactory=function(a){var b=M.bind(null,a);b.type=a;return b};exports.createRef=function(){return{current:null}};
exports.forwardRef=function(a){return{$$typeof:v,render:a}};exports.isValidElement=O;exports.lazy=function(a){return{$$typeof:y,_payload:{_status:-1,_result:a},_init:T}};exports.memo=function(a,b){return{$$typeof:x,type:a,compare:void 0===b?null:b}};exports.startTransition=function(a){var b=V.transition;V.transition={};try{a()}finally{V.transition=b}};exports.unstable_act=function(){throw Error("act(...) is not supported in production builds of React.");};
exports.useCallback=function(a,b){return U.current.useCallback(a,b)};exports.useContext=function(a){return U.current.useContext(a)};exports.useDebugValue=function(){};exports.useDeferredValue=function(a){return U.current.useDeferredValue(a)};exports.useEffect=function(a,b){return U.current.useEffect(a,b)};exports.useId=function(){return U.current.useId()};exports.useImperativeHandle=function(a,b,e){return U.current.useImperativeHandle(a,b,e)};
exports.useInsertionEffect=function(a,b){return U.current.useInsertionEffect(a,b)};exports.useLayoutEffect=function(a,b){return U.current.useLayoutEffect(a,b)};exports.useMemo=function(a,b){return U.current.useMemo(a,b)};exports.useReducer=function(a,b,e){return U.current.useReducer(a,b,e)};exports.useRef=function(a){return U.current.useRef(a)};exports.useState=function(a){return U.current.useState(a)};exports.useSyncExternalStore=function(a,b,e){return U.current.useSyncExternalStore(a,b,e)};
exports.useTransition=function(){return U.current.useTransition()};exports.version="18.2.0";


/***/ }),

/***/ 2784:
/***/ ((module, __unused_webpack_exports, __webpack_require__) => {

"use strict";


if (true) {
  module.exports = __webpack_require__(3426);
} else {}


/***/ }),

/***/ 4896:
/***/ ((module) => {

/**
 * This file automatically generated from `pre-publish.js`.
 * Do not manually edit.
 */

module.exports = {
  "area": true,
  "base": true,
  "br": true,
  "col": true,
  "embed": true,
  "hr": true,
  "img": true,
  "input": true,
  "link": true,
  "meta": true,
  "param": true,
  "source": true,
  "track": true,
  "wbr": true
};


/***/ }),

/***/ 8588:
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

"use strict";

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  Db: () => (/* reexport */ initReactI18next),
  $G: () => (/* reexport */ useTranslation_useTranslation)
});

// UNUSED EXPORTS: I18nContext, I18nextProvider, Trans, TransWithoutContext, Translation, composeInitialProps, date, getDefaults, getI18n, getInitialProps, number, plural, select, selectOrdinal, setDefaults, setI18n, time, useSSR, withSSR, withTranslation

// EXTERNAL MODULE: ../../node_modules/react/index.js
var react = __webpack_require__(2784);
// EXTERNAL MODULE: ../../node_modules/void-elements/index.js
var void_elements = __webpack_require__(4896);
var void_elements_default = /*#__PURE__*/__webpack_require__.n(void_elements);
;// CONCATENATED MODULE: ../../node_modules/html-parse-stringify/dist/html-parse-stringify.module.js
var t=/\s([^'"/\s><]+?)[\s/>]|([^\s=]+)=\s?(".*?"|'.*?')/g;function n(n){var r={type:"tag",name:"",voidElement:!1,attrs:{},children:[]},i=n.match(/<\/?([^\s]+?)[/\s>]/);if(i&&(r.name=i[1],((void_elements_default())[i[1]]||"/"===n.charAt(n.length-2))&&(r.voidElement=!0),r.name.startsWith("!--"))){var s=n.indexOf("--\x3e");return{type:"comment",comment:-1!==s?n.slice(4,s):""}}for(var a=new RegExp(t),c=null;null!==(c=a.exec(n));)if(c[0].trim())if(c[1]){var o=c[1].trim(),l=[o,""];o.indexOf("=")>-1&&(l=o.split("=")),r.attrs[l[0]]=l[1],a.lastIndex--}else c[2]&&(r.attrs[c[2]]=c[3].trim().substring(1,c[3].length-1));return r}var r=/<[a-zA-Z0-9\-\!\/](?:"[^"]*"|'[^']*'|[^'">])*>/g,i=/^\s*$/,s=Object.create(null);function a(e,t){switch(t.type){case"text":return e+t.content;case"tag":return e+="<"+t.name+(t.attrs?function(e){var t=[];for(var n in e)t.push(n+'="'+e[n]+'"');return t.length?" "+t.join(" "):""}(t.attrs):"")+(t.voidElement?"/>":">"),t.voidElement?e:e+t.children.reduce(a,"")+"</"+t.name+">";case"comment":return e+"\x3c!--"+t.comment+"--\x3e"}}var c={parse:function(e,t){t||(t={}),t.components||(t.components=s);var a,c=[],o=[],l=-1,m=!1;if(0!==e.indexOf("<")){var u=e.indexOf("<");c.push({type:"text",content:-1===u?e:e.substring(0,u)})}return e.replace(r,function(r,s){if(m){if(r!=="</"+a.name+">")return;m=!1}var u,f="/"!==r.charAt(1),h=r.startsWith("\x3c!--"),p=s+r.length,d=e.charAt(p);if(h){var v=n(r);return l<0?(c.push(v),c):((u=o[l]).children.push(v),c)}if(f&&(l++,"tag"===(a=n(r)).type&&t.components[a.name]&&(a.type="component",m=!0),a.voidElement||m||!d||"<"===d||a.children.push({type:"text",content:e.slice(p,e.indexOf("<",p))}),0===l&&c.push(a),(u=o[l-1])&&u.children.push(a),o[l]=a),(!f||a.voidElement)&&(l>-1&&(a.voidElement||a.name===r.slice(2,-1))&&(l--,a=-1===l?c:o[l]),!m&&"<"!==d&&d)){u=-1===l?c:o[l].children;var x=e.indexOf("<",p),g=e.slice(p,-1===x?void 0:x);i.test(g)&&(g=" "),(x>-1&&l+u.length>=0||" "!==g)&&u.push({type:"text",content:g})}}),c},stringify:function(e){return e.reduce(function(e,t){return e+a("",t)},"")}};/* harmony default export */ const html_parse_stringify_module = ((/* unused pure expression or super */ null && (c)));
//# sourceMappingURL=html-parse-stringify.module.js.map

;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/utils.js
function utils_warn() {
  if (console && console.warn) {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    if (typeof args[0] === 'string') args[0] = `react-i18next:: ${args[0]}`;
    console.warn(...args);
  }
}
const alreadyWarned = {};
function utils_warnOnce() {
  for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
    args[_key2] = arguments[_key2];
  }
  if (typeof args[0] === 'string' && alreadyWarned[args[0]]) return;
  if (typeof args[0] === 'string') alreadyWarned[args[0]] = new Date();
  utils_warn(...args);
}
const loadedClb = (i18n, cb) => () => {
  if (i18n.isInitialized) {
    cb();
  } else {
    const initialized = () => {
      setTimeout(() => {
        i18n.off('initialized', initialized);
      }, 0);
      cb();
    };
    i18n.on('initialized', initialized);
  }
};
function loadNamespaces(i18n, ns, cb) {
  i18n.loadNamespaces(ns, loadedClb(i18n, cb));
}
function loadLanguages(i18n, lng, ns, cb) {
  if (typeof ns === 'string') ns = [ns];
  ns.forEach(n => {
    if (i18n.options.ns.indexOf(n) < 0) i18n.options.ns.push(n);
  });
  i18n.loadLanguages(lng, loadedClb(i18n, cb));
}
function oldI18nextHasLoadedNamespace(ns, i18n) {
  let options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  const lng = i18n.languages[0];
  const fallbackLng = i18n.options ? i18n.options.fallbackLng : false;
  const lastLng = i18n.languages[i18n.languages.length - 1];
  if (lng.toLowerCase() === 'cimode') return true;
  const loadNotPending = (l, n) => {
    const loadState = i18n.services.backendConnector.state[`${l}|${n}`];
    return loadState === -1 || loadState === 2;
  };
  if (options.bindI18n && options.bindI18n.indexOf('languageChanging') > -1 && i18n.services.backendConnector.backend && i18n.isLanguageChangingTo && !loadNotPending(i18n.isLanguageChangingTo, ns)) return false;
  if (i18n.hasResourceBundle(lng, ns)) return true;
  if (!i18n.services.backendConnector.backend || i18n.options.resources && !i18n.options.partialBundledLanguages) return true;
  if (loadNotPending(lng, ns) && (!fallbackLng || loadNotPending(lastLng, ns))) return true;
  return false;
}
function hasLoadedNamespace(ns, i18n) {
  let options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  if (!i18n.languages || !i18n.languages.length) {
    utils_warnOnce('i18n.languages were undefined or empty', i18n.languages);
    return true;
  }
  const isNewerI18next = i18n.options.ignoreJSONStructure !== undefined;
  if (!isNewerI18next) {
    return oldI18nextHasLoadedNamespace(ns, i18n, options);
  }
  return i18n.hasLoadedNamespace(ns, {
    lng: options.lng,
    precheck: (i18nInstance, loadNotPending) => {
      if (options.bindI18n && options.bindI18n.indexOf('languageChanging') > -1 && i18nInstance.services.backendConnector.backend && i18nInstance.isLanguageChangingTo && !loadNotPending(i18nInstance.isLanguageChangingTo, ns)) return false;
    }
  });
}
function utils_getDisplayName(Component) {
  return Component.displayName || Component.name || (typeof Component === 'string' && Component.length > 0 ? Component : 'Unknown');
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/unescape.js
const matchHtmlEntity = /&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g;
const htmlEntities = {
  '&amp;': '&',
  '&#38;': '&',
  '&lt;': '<',
  '&#60;': '<',
  '&gt;': '>',
  '&#62;': '>',
  '&apos;': "'",
  '&#39;': "'",
  '&quot;': '"',
  '&#34;': '"',
  '&nbsp;': ' ',
  '&#160;': ' ',
  '&copy;': '©',
  '&#169;': '©',
  '&reg;': '®',
  '&#174;': '®',
  '&hellip;': '…',
  '&#8230;': '…',
  '&#x2F;': '/',
  '&#47;': '/'
};
const unescapeHtmlEntity = m => htmlEntities[m];
const unescape_unescape = text => text.replace(matchHtmlEntity, unescapeHtmlEntity);
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/defaults.js

let defaultOptions = {
  bindI18n: 'languageChanged',
  bindI18nStore: '',
  transEmptyNodeValue: '',
  transSupportBasicHtmlNodes: true,
  transWrapTextNodes: '',
  transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
  useSuspense: true,
  unescape: unescape_unescape
};
function setDefaults() {
  let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  defaultOptions = {
    ...defaultOptions,
    ...options
  };
}
function defaults_getDefaults() {
  return defaultOptions;
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/TransWithoutContext.js






function hasChildren(node, checkLength) {
  if (!node) return false;
  const base = node.props ? node.props.children : node.children;
  if (checkLength) return base.length > 0;
  return !!base;
}
function getChildren(node) {
  if (!node) return [];
  const children = node.props ? node.props.children : node.children;
  return node.props && node.props.i18nIsDynamicList ? getAsArray(children) : children;
}
function hasValidReactChildren(children) {
  if (Object.prototype.toString.call(children) !== '[object Array]') return false;
  return children.every(child => isValidElement(child));
}
function getAsArray(data) {
  return Array.isArray(data) ? data : [data];
}
function mergeProps(source, target) {
  const newTarget = {
    ...target
  };
  newTarget.props = Object.assign(source.props, target.props);
  return newTarget;
}
function nodesToString(children, i18nOptions) {
  if (!children) return '';
  let stringNode = '';
  const childrenArray = getAsArray(children);
  const keepArray = i18nOptions.transSupportBasicHtmlNodes && i18nOptions.transKeepBasicHtmlNodesFor ? i18nOptions.transKeepBasicHtmlNodesFor : [];
  childrenArray.forEach((child, childIndex) => {
    if (typeof child === 'string') {
      stringNode += `${child}`;
    } else if (isValidElement(child)) {
      const childPropsCount = Object.keys(child.props).length;
      const shouldKeepChild = keepArray.indexOf(child.type) > -1;
      const childChildren = child.props.children;
      if (!childChildren && shouldKeepChild && childPropsCount === 0) {
        stringNode += `<${child.type}/>`;
      } else if (!childChildren && (!shouldKeepChild || childPropsCount !== 0)) {
        stringNode += `<${childIndex}></${childIndex}>`;
      } else if (child.props.i18nIsDynamicList) {
        stringNode += `<${childIndex}></${childIndex}>`;
      } else if (shouldKeepChild && childPropsCount === 1 && typeof childChildren === 'string') {
        stringNode += `<${child.type}>${childChildren}</${child.type}>`;
      } else {
        const content = nodesToString(childChildren, i18nOptions);
        stringNode += `<${childIndex}>${content}</${childIndex}>`;
      }
    } else if (child === null) {
      warn(`Trans: the passed in value is invalid - seems you passed in a null child.`);
    } else if (typeof child === 'object') {
      const {
        format,
        ...clone
      } = child;
      const keys = Object.keys(clone);
      if (keys.length === 1) {
        const value = format ? `${keys[0]}, ${format}` : keys[0];
        stringNode += `{{${value}}}`;
      } else {
        warn(`react-i18next: the passed in object contained more than one variable - the object should look like {{ value, format }} where format is optional.`, child);
      }
    } else {
      warn(`Trans: the passed in value is invalid - seems you passed in a variable like {number} - please pass in variables for interpolation as full objects like {{number}}.`, child);
    }
  });
  return stringNode;
}
function renderNodes(children, targetString, i18n, i18nOptions, combinedTOpts, shouldUnescape) {
  if (targetString === '') return [];
  const keepArray = i18nOptions.transKeepBasicHtmlNodesFor || [];
  const emptyChildrenButNeedsHandling = targetString && new RegExp(keepArray.map(keep => `<${keep}`).join('|')).test(targetString);
  if (!children && !emptyChildrenButNeedsHandling && !shouldUnescape) return [targetString];
  const data = {};
  function getData(childs) {
    const childrenArray = getAsArray(childs);
    childrenArray.forEach(child => {
      if (typeof child === 'string') return;
      if (hasChildren(child)) getData(getChildren(child));else if (typeof child === 'object' && !isValidElement(child)) Object.assign(data, child);
    });
  }
  getData(children);
  const ast = HTML.parse(`<0>${targetString}</0>`);
  const opts = {
    ...data,
    ...combinedTOpts
  };
  function renderInner(child, node, rootReactNode) {
    const childs = getChildren(child);
    const mappedChildren = mapAST(childs, node.children, rootReactNode);
    return hasValidReactChildren(childs) && mappedChildren.length === 0 || child.props && child.props.i18nIsDynamicList ? childs : mappedChildren;
  }
  function pushTranslatedJSX(child, inner, mem, i, isVoid) {
    if (child.dummy) {
      child.children = inner;
      mem.push(cloneElement(child, {
        key: i
      }, isVoid ? undefined : inner));
    } else {
      mem.push(...Children.map([child], c => {
        const props = {
          ...c.props
        };
        delete props.i18nIsDynamicList;
        return React.createElement(c.type, _extends({}, props, {
          key: i,
          ref: c.ref
        }, isVoid ? {} : {
          children: inner
        }));
      }));
    }
  }
  function mapAST(reactNode, astNode, rootReactNode) {
    const reactNodes = getAsArray(reactNode);
    const astNodes = getAsArray(astNode);
    return astNodes.reduce((mem, node, i) => {
      const translationContent = node.children && node.children[0] && node.children[0].content && i18n.services.interpolator.interpolate(node.children[0].content, opts, i18n.language);
      if (node.type === 'tag') {
        let tmp = reactNodes[parseInt(node.name, 10)];
        if (rootReactNode.length === 1 && !tmp) tmp = rootReactNode[0][node.name];
        if (!tmp) tmp = {};
        const child = Object.keys(node.attrs).length !== 0 ? mergeProps({
          props: node.attrs
        }, tmp) : tmp;
        const isElement = isValidElement(child);
        const isValidTranslationWithChildren = isElement && hasChildren(node, true) && !node.voidElement;
        const isEmptyTransWithHTML = emptyChildrenButNeedsHandling && typeof child === 'object' && child.dummy && !isElement;
        const isKnownComponent = typeof children === 'object' && children !== null && Object.hasOwnProperty.call(children, node.name);
        if (typeof child === 'string') {
          const value = i18n.services.interpolator.interpolate(child, opts, i18n.language);
          mem.push(value);
        } else if (hasChildren(child) || isValidTranslationWithChildren) {
          const inner = renderInner(child, node, rootReactNode);
          pushTranslatedJSX(child, inner, mem, i);
        } else if (isEmptyTransWithHTML) {
          const inner = mapAST(reactNodes, node.children, rootReactNode);
          pushTranslatedJSX(child, inner, mem, i);
        } else if (Number.isNaN(parseFloat(node.name))) {
          if (isKnownComponent) {
            const inner = renderInner(child, node, rootReactNode);
            pushTranslatedJSX(child, inner, mem, i, node.voidElement);
          } else if (i18nOptions.transSupportBasicHtmlNodes && keepArray.indexOf(node.name) > -1) {
            if (node.voidElement) {
              mem.push(createElement(node.name, {
                key: `${node.name}-${i}`
              }));
            } else {
              const inner = mapAST(reactNodes, node.children, rootReactNode);
              mem.push(createElement(node.name, {
                key: `${node.name}-${i}`
              }, inner));
            }
          } else if (node.voidElement) {
            mem.push(`<${node.name} />`);
          } else {
            const inner = mapAST(reactNodes, node.children, rootReactNode);
            mem.push(`<${node.name}>${inner}</${node.name}>`);
          }
        } else if (typeof child === 'object' && !isElement) {
          const content = node.children[0] ? translationContent : null;
          if (content) mem.push(content);
        } else {
          pushTranslatedJSX(child, translationContent, mem, i, node.children.length !== 1 || !translationContent);
        }
      } else if (node.type === 'text') {
        const wrapTextNodes = i18nOptions.transWrapTextNodes;
        const content = shouldUnescape ? i18nOptions.unescape(i18n.services.interpolator.interpolate(node.content, opts, i18n.language)) : i18n.services.interpolator.interpolate(node.content, opts, i18n.language);
        if (wrapTextNodes) {
          mem.push(createElement(wrapTextNodes, {
            key: `${node.name}-${i}`
          }, content));
        } else {
          mem.push(content);
        }
      }
      return mem;
    }, []);
  }
  const result = mapAST([{
    dummy: true,
    children: children || []
  }], ast, getAsArray(children || []));
  return getChildren(result[0]);
}
function Trans(_ref) {
  let {
    children,
    count,
    parent,
    i18nKey,
    context,
    tOptions = {},
    values,
    defaults,
    components,
    ns,
    i18n: i18nFromProps,
    t: tFromProps,
    shouldUnescape,
    ...additionalProps
  } = _ref;
  const i18n = i18nFromProps || getI18n();
  if (!i18n) {
    warnOnce('You will need to pass in an i18next instance by using i18nextReactModule');
    return children;
  }
  const t = tFromProps || i18n.t.bind(i18n) || (k => k);
  if (context) tOptions.context = context;
  const reactI18nextOptions = {
    ...getDefaults(),
    ...(i18n.options && i18n.options.react)
  };
  let namespaces = ns || t.ns || i18n.options && i18n.options.defaultNS;
  namespaces = typeof namespaces === 'string' ? [namespaces] : namespaces || ['translation'];
  const nodeAsString = nodesToString(children, reactI18nextOptions);
  const defaultValue = defaults || nodeAsString || reactI18nextOptions.transEmptyNodeValue || i18nKey;
  const {
    hashTransKey
  } = reactI18nextOptions;
  const key = i18nKey || (hashTransKey ? hashTransKey(nodeAsString || defaultValue) : nodeAsString || defaultValue);
  if (i18n.options && i18n.options.interpolation && i18n.options.interpolation.defaultVariables) {
    values = values && Object.keys(values).length > 0 ? {
      ...values,
      ...i18n.options.interpolation.defaultVariables
    } : {
      ...i18n.options.interpolation.defaultVariables
    };
  }
  const interpolationOverride = values ? tOptions.interpolation : {
    interpolation: {
      ...tOptions.interpolation,
      prefix: '#$?',
      suffix: '?$#'
    }
  };
  const combinedTOpts = {
    ...tOptions,
    count,
    ...values,
    ...interpolationOverride,
    defaultValue,
    ns: namespaces
  };
  const translation = key ? t(key, combinedTOpts) : defaultValue;
  if (components) {
    Object.keys(components).forEach(c => {
      const comp = components[c];
      if (typeof comp.type === 'function' || !comp.props || !comp.props.children || translation.indexOf(`${c}/>`) < 0 && translation.indexOf(`${c} />`) < 0) return;
      function Componentized() {
        return React.createElement(React.Fragment, null, comp);
      }
      components[c] = React.createElement(Componentized, null);
    });
  }
  const content = renderNodes(components || children, translation, i18n, reactI18nextOptions, combinedTOpts, shouldUnescape);
  const useAsParent = parent !== undefined ? parent : reactI18nextOptions.defaultTransParent;
  return useAsParent ? createElement(useAsParent, additionalProps, content) : content;
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/i18nInstance.js
let i18nInstance;
function setI18n(instance) {
  i18nInstance = instance;
}
function i18nInstance_getI18n() {
  return i18nInstance;
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/initReactI18next.js


const initReactI18next = {
  type: '3rdParty',
  init(instance) {
    setDefaults(instance.options.react);
    setI18n(instance);
  }
};
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/context.js





const context_I18nContext = (0,react.createContext)();
class ReportNamespaces {
  constructor() {
    this.usedNamespaces = {};
  }
  addUsedNamespaces(namespaces) {
    namespaces.forEach(ns => {
      if (!this.usedNamespaces[ns]) this.usedNamespaces[ns] = true;
    });
  }
  getUsedNamespaces() {
    return Object.keys(this.usedNamespaces);
  }
}
function context_composeInitialProps(ForComponent) {
  return ctx => new Promise(resolve => {
    const i18nInitialProps = getInitialProps();
    if (ForComponent.getInitialProps) {
      ForComponent.getInitialProps(ctx).then(componentsInitialProps => {
        resolve({
          ...componentsInitialProps,
          ...i18nInitialProps
        });
      });
    } else {
      resolve(i18nInitialProps);
    }
  });
}
function getInitialProps() {
  const i18n = getI18n();
  const namespaces = i18n.reportNamespaces ? i18n.reportNamespaces.getUsedNamespaces() : [];
  const ret = {};
  const initialI18nStore = {};
  i18n.languages.forEach(l => {
    initialI18nStore[l] = {};
    namespaces.forEach(ns => {
      initialI18nStore[l][ns] = i18n.getResourceBundle(l, ns) || {};
    });
  });
  ret.initialI18nStore = initialI18nStore;
  ret.initialLanguage = i18n.language;
  return ret;
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/Trans.js




function Trans_Trans(_ref) {
  let {
    children,
    count,
    parent,
    i18nKey,
    context,
    tOptions = {},
    values,
    defaults,
    components,
    ns,
    i18n: i18nFromProps,
    t: tFromProps,
    shouldUnescape,
    ...additionalProps
  } = _ref;
  const {
    i18n: i18nFromContext,
    defaultNS: defaultNSFromContext
  } = useContext(I18nContext) || {};
  const i18n = i18nFromProps || i18nFromContext || getI18n();
  const t = tFromProps || i18n && i18n.t.bind(i18n);
  return TransWithoutContext({
    children,
    count,
    parent,
    i18nKey,
    context,
    tOptions,
    values,
    defaults,
    components,
    ns: ns || t && t.ns || defaultNSFromContext || i18n && i18n.options && i18n.options.defaultNS,
    i18n,
    t: tFromProps,
    shouldUnescape,
    ...additionalProps
  });
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/useTranslation.js



const usePrevious = (value, ignore) => {
  const ref = (0,react.useRef)();
  (0,react.useEffect)(() => {
    ref.current = ignore ? ref.current : value;
  }, [value, ignore]);
  return ref.current;
};
function useTranslation_useTranslation(ns) {
  let props = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  const {
    i18n: i18nFromProps
  } = props;
  const {
    i18n: i18nFromContext,
    defaultNS: defaultNSFromContext
  } = (0,react.useContext)(context_I18nContext) || {};
  const i18n = i18nFromProps || i18nFromContext || i18nInstance_getI18n();
  if (i18n && !i18n.reportNamespaces) i18n.reportNamespaces = new ReportNamespaces();
  if (!i18n) {
    utils_warnOnce('You will need to pass in an i18next instance by using initReactI18next');
    const notReadyT = (k, optsOrDefaultValue) => {
      if (typeof optsOrDefaultValue === 'string') return optsOrDefaultValue;
      if (optsOrDefaultValue && typeof optsOrDefaultValue === 'object' && typeof optsOrDefaultValue.defaultValue === 'string') return optsOrDefaultValue.defaultValue;
      return Array.isArray(k) ? k[k.length - 1] : k;
    };
    const retNotReady = [notReadyT, {}, false];
    retNotReady.t = notReadyT;
    retNotReady.i18n = {};
    retNotReady.ready = false;
    return retNotReady;
  }
  if (i18n.options.react && i18n.options.react.wait !== undefined) utils_warnOnce('It seems you are still using the old wait option, you may migrate to the new useSuspense behaviour.');
  const i18nOptions = {
    ...defaults_getDefaults(),
    ...i18n.options.react,
    ...props
  };
  const {
    useSuspense,
    keyPrefix
  } = i18nOptions;
  let namespaces = ns || defaultNSFromContext || i18n.options && i18n.options.defaultNS;
  namespaces = typeof namespaces === 'string' ? [namespaces] : namespaces || ['translation'];
  if (i18n.reportNamespaces.addUsedNamespaces) i18n.reportNamespaces.addUsedNamespaces(namespaces);
  const ready = (i18n.isInitialized || i18n.initializedStoreOnce) && namespaces.every(n => hasLoadedNamespace(n, i18n, i18nOptions));
  function getT() {
    return i18n.getFixedT(props.lng || null, i18nOptions.nsMode === 'fallback' ? namespaces : namespaces[0], keyPrefix);
  }
  const [t, setT] = (0,react.useState)(getT);
  let joinedNS = namespaces.join();
  if (props.lng) joinedNS = `${props.lng}${joinedNS}`;
  const previousJoinedNS = usePrevious(joinedNS);
  const isMounted = (0,react.useRef)(true);
  (0,react.useEffect)(() => {
    const {
      bindI18n,
      bindI18nStore
    } = i18nOptions;
    isMounted.current = true;
    if (!ready && !useSuspense) {
      if (props.lng) {
        loadLanguages(i18n, props.lng, namespaces, () => {
          if (isMounted.current) setT(getT);
        });
      } else {
        loadNamespaces(i18n, namespaces, () => {
          if (isMounted.current) setT(getT);
        });
      }
    }
    if (ready && previousJoinedNS && previousJoinedNS !== joinedNS && isMounted.current) {
      setT(getT);
    }
    function boundReset() {
      if (isMounted.current) setT(getT);
    }
    if (bindI18n && i18n) i18n.on(bindI18n, boundReset);
    if (bindI18nStore && i18n) i18n.store.on(bindI18nStore, boundReset);
    return () => {
      isMounted.current = false;
      if (bindI18n && i18n) bindI18n.split(' ').forEach(e => i18n.off(e, boundReset));
      if (bindI18nStore && i18n) bindI18nStore.split(' ').forEach(e => i18n.store.off(e, boundReset));
    };
  }, [i18n, joinedNS]);
  const isInitial = (0,react.useRef)(true);
  (0,react.useEffect)(() => {
    if (isMounted.current && !isInitial.current) {
      setT(getT);
    }
    isInitial.current = false;
  }, [i18n, keyPrefix]);
  const ret = [t, i18n, ready];
  ret.t = t;
  ret.i18n = i18n;
  ret.ready = ready;
  if (ready) return ret;
  if (!ready && !useSuspense) return ret;
  throw new Promise(resolve => {
    if (props.lng) {
      loadLanguages(i18n, props.lng, namespaces, () => resolve());
    } else {
      loadNamespaces(i18n, namespaces, () => resolve());
    }
  });
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/withTranslation.js



function withTranslation(ns) {
  let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  return function Extend(WrappedComponent) {
    function I18nextWithTranslation(_ref) {
      let {
        forwardedRef,
        ...rest
      } = _ref;
      const [t, i18n, ready] = useTranslation(ns, {
        ...rest,
        keyPrefix: options.keyPrefix
      });
      const passDownProps = {
        ...rest,
        t,
        i18n,
        tReady: ready
      };
      if (options.withRef && forwardedRef) {
        passDownProps.ref = forwardedRef;
      } else if (!options.withRef && forwardedRef) {
        passDownProps.forwardedRef = forwardedRef;
      }
      return createElement(WrappedComponent, passDownProps);
    }
    I18nextWithTranslation.displayName = `withI18nextTranslation(${getDisplayName(WrappedComponent)})`;
    I18nextWithTranslation.WrappedComponent = WrappedComponent;
    const forwardRef = (props, ref) => createElement(I18nextWithTranslation, Object.assign({}, props, {
      forwardedRef: ref
    }));
    return options.withRef ? forwardRefReact(forwardRef) : I18nextWithTranslation;
  };
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/Translation.js

function Translation(props) {
  const {
    ns,
    children,
    ...options
  } = props;
  const [t, i18n, ready] = useTranslation(ns, options);
  return children(t, {
    i18n,
    lng: i18n.language
  }, ready);
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/I18nextProvider.js


function I18nextProvider(_ref) {
  let {
    i18n,
    defaultNS,
    children
  } = _ref;
  const value = useMemo(() => ({
    i18n,
    defaultNS
  }), [i18n, defaultNS]);
  return createElement(I18nContext.Provider, {
    value
  }, children);
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/useSSR.js


function useSSR_useSSR(initialI18nStore, initialLanguage) {
  let props = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
  const {
    i18n: i18nFromProps
  } = props;
  const {
    i18n: i18nFromContext
  } = useContext(I18nContext) || {};
  const i18n = i18nFromProps || i18nFromContext || getI18n();
  if (i18n.options && i18n.options.isClone) return;
  if (initialI18nStore && !i18n.initializedStoreOnce) {
    i18n.services.resourceStore.data = initialI18nStore;
    i18n.options.ns = Object.values(initialI18nStore).reduce((mem, lngResources) => {
      Object.keys(lngResources).forEach(ns => {
        if (mem.indexOf(ns) < 0) mem.push(ns);
      });
      return mem;
    }, i18n.options.ns);
    i18n.initializedStoreOnce = true;
    i18n.isInitialized = true;
  }
  if (initialLanguage && !i18n.initializedLanguageOnce) {
    i18n.changeLanguage(initialLanguage);
    i18n.initializedLanguageOnce = true;
  }
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/withSSR.js




function withSSR() {
  return function Extend(WrappedComponent) {
    function I18nextWithSSR(_ref) {
      let {
        initialI18nStore,
        initialLanguage,
        ...rest
      } = _ref;
      useSSR(initialI18nStore, initialLanguage);
      return createElement(WrappedComponent, {
        ...rest
      });
    }
    I18nextWithSSR.getInitialProps = composeInitialProps(WrappedComponent);
    I18nextWithSSR.displayName = `withI18nextSSR(${getDisplayName(WrappedComponent)})`;
    I18nextWithSSR.WrappedComponent = WrappedComponent;
    return I18nextWithSSR;
  };
}
;// CONCATENATED MODULE: ../../node_modules/react-i18next/dist/es/index.js












const date = () => '';
const time = () => '';
const number = () => '';
const es_select = () => '';
const plural = () => '';
const selectOrdinal = () => '';

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn, priority) => {
/******/ 			if(chunkIds) {
/******/ 				priority = priority || 0;
/******/ 				for(var i = deferred.length; i > 0 && deferred[i - 1][2] > priority; i--) deferred[i] = deferred[i - 1];
/******/ 				deferred[i] = [chunkIds, fn, priority];
/******/ 				return;
/******/ 			}
/******/ 			var notFulfilled = Infinity;
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				var [chunkIds, fn, priority] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if ((priority & 1 === 0 || notFulfilled >= priority) && Object.keys(__webpack_require__.O).every((key) => (__webpack_require__.O[key](chunkIds[j])))) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 						if(priority < notFulfilled) notFulfilled = priority;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/chunk prefetch function */
/******/ 	(() => {
/******/ 		__webpack_require__.F = {};
/******/ 		__webpack_require__.E = (chunkId) => {
/******/ 			Object.keys(__webpack_require__.F).map((key) => {
/******/ 				__webpack_require__.F[key](chunkId);
/******/ 			});
/******/ 		}
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/create fake namespace object */
/******/ 	(() => {
/******/ 		var getProto = Object.getPrototypeOf ? (obj) => (Object.getPrototypeOf(obj)) : (obj) => (obj.__proto__);
/******/ 		var leafPrototypes;
/******/ 		// create a fake namespace object
/******/ 		// mode & 1: value is a module id, require it
/******/ 		// mode & 2: merge all properties of value into the ns
/******/ 		// mode & 4: return value when already ns object
/******/ 		// mode & 16: return value when it's Promise-like
/******/ 		// mode & 8|1: behave like require
/******/ 		__webpack_require__.t = function(value, mode) {
/******/ 			if(mode & 1) value = this(value);
/******/ 			if(mode & 8) return value;
/******/ 			if(typeof value === 'object' && value) {
/******/ 				if((mode & 4) && value.__esModule) return value;
/******/ 				if((mode & 16) && typeof value.then === 'function') return value;
/******/ 			}
/******/ 			var ns = Object.create(null);
/******/ 			__webpack_require__.r(ns);
/******/ 			var def = {};
/******/ 			leafPrototypes = leafPrototypes || [null, getProto({}), getProto([]), getProto(getProto)];
/******/ 			for(var current = mode & 2 && value; typeof current == 'object' && !~leafPrototypes.indexOf(current); current = getProto(current)) {
/******/ 				Object.getOwnPropertyNames(current).forEach((key) => (def[key] = () => (value[key])));
/******/ 			}
/******/ 			def['default'] = () => (value);
/******/ 			__webpack_require__.d(ns, def);
/******/ 			return ns;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/ensure chunk */
/******/ 	(() => {
/******/ 		__webpack_require__.f = {};
/******/ 		// This file contains only the entry chunk.
/******/ 		// The chunk loading function for additional chunks
/******/ 		__webpack_require__.e = (chunkId) => {
/******/ 			return Promise.all(Object.keys(__webpack_require__.f).reduce((promises, key) => {
/******/ 				__webpack_require__.f[key](chunkId, promises);
/******/ 				return promises;
/******/ 			}, []));
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/get javascript chunk filename */
/******/ 	(() => {
/******/ 		// This function allow to reference async chunks
/******/ 		__webpack_require__.u = (chunkId) => {
/******/ 			// return url for filenames based on template
/******/ 			return "" + chunkId + ".js";
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/global */
/******/ 	(() => {
/******/ 		__webpack_require__.g = (function() {
/******/ 			if (typeof globalThis === 'object') return globalThis;
/******/ 			try {
/******/ 				return this || new Function('return this')();
/******/ 			} catch (e) {
/******/ 				if (typeof window === 'object') return window;
/******/ 			}
/******/ 		})();
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/load script */
/******/ 	(() => {
/******/ 		var inProgress = {};
/******/ 		var dataWebpackPrefix = "storefront:";
/******/ 		// loadScript function to load a script via script tag
/******/ 		__webpack_require__.l = (url, done, key, chunkId) => {
/******/ 			if(inProgress[url]) { inProgress[url].push(done); return; }
/******/ 			var script, needAttach;
/******/ 			if(key !== undefined) {
/******/ 				var scripts = document.getElementsByTagName("script");
/******/ 				for(var i = 0; i < scripts.length; i++) {
/******/ 					var s = scripts[i];
/******/ 					if(s.getAttribute("src") == url || s.getAttribute("data-webpack") == dataWebpackPrefix + key) { script = s; break; }
/******/ 				}
/******/ 			}
/******/ 			if(!script) {
/******/ 				needAttach = true;
/******/ 				script = document.createElement('script');
/******/ 		
/******/ 				script.charset = 'utf-8';
/******/ 				script.timeout = 120;
/******/ 				if (__webpack_require__.nc) {
/******/ 					script.setAttribute("nonce", __webpack_require__.nc);
/******/ 				}
/******/ 				script.setAttribute("data-webpack", dataWebpackPrefix + key);
/******/ 		
/******/ 				script.src = url;
/******/ 			}
/******/ 			inProgress[url] = [done];
/******/ 			var onScriptComplete = (prev, event) => {
/******/ 				// avoid mem leaks in IE.
/******/ 				script.onerror = script.onload = null;
/******/ 				clearTimeout(timeout);
/******/ 				var doneFns = inProgress[url];
/******/ 				delete inProgress[url];
/******/ 				script.parentNode && script.parentNode.removeChild(script);
/******/ 				doneFns && doneFns.forEach((fn) => (fn(event)));
/******/ 				if(prev) return prev(event);
/******/ 			}
/******/ 			var timeout = setTimeout(onScriptComplete.bind(null, undefined, { type: 'timeout', target: script }), 120000);
/******/ 			script.onerror = onScriptComplete.bind(null, script.onerror);
/******/ 			script.onload = onScriptComplete.bind(null, script.onload);
/******/ 			needAttach && document.head.appendChild(script);
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/publicPath */
/******/ 	(() => {
/******/ 		var scriptUrl;
/******/ 		if (__webpack_require__.g.importScripts) scriptUrl = __webpack_require__.g.location + "";
/******/ 		var document = __webpack_require__.g.document;
/******/ 		if (!scriptUrl && document) {
/******/ 			if (document.currentScript)
/******/ 				scriptUrl = document.currentScript.src;
/******/ 			if (!scriptUrl) {
/******/ 				var scripts = document.getElementsByTagName("script");
/******/ 				if(scripts.length) {
/******/ 					var i = scripts.length - 1;
/******/ 					while (i > -1 && !scriptUrl) scriptUrl = scripts[i--].src;
/******/ 				}
/******/ 			}
/******/ 		}
/******/ 		// When supporting browsers where an automatic publicPath is not supported you must specify an output.publicPath manually via configuration
/******/ 		// or pass an empty string ("") and set the __webpack_public_path__ variable from your code to use your own logic.
/******/ 		if (!scriptUrl) throw new Error("Automatic publicPath is not supported in this browser");
/******/ 		scriptUrl = scriptUrl.replace(/#.*$/, "").replace(/\?.*$/, "").replace(/\/[^\/]+$/, "/");
/******/ 		__webpack_require__.p = scriptUrl;
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		// no baseURI
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			345: 0
/******/ 		};
/******/ 		
/******/ 		__webpack_require__.f.j = (chunkId, promises) => {
/******/ 				// JSONP chunk loading for javascript
/******/ 				var installedChunkData = __webpack_require__.o(installedChunks, chunkId) ? installedChunks[chunkId] : undefined;
/******/ 				if(installedChunkData !== 0) { // 0 means "already installed".
/******/ 		
/******/ 					// a Promise means "currently loading".
/******/ 					if(installedChunkData) {
/******/ 						promises.push(installedChunkData[2]);
/******/ 					} else {
/******/ 						if(true) { // all chunks have JS
/******/ 							// setup Promise in chunk cache
/******/ 							var promise = new Promise((resolve, reject) => (installedChunkData = installedChunks[chunkId] = [resolve, reject]));
/******/ 							promises.push(installedChunkData[2] = promise);
/******/ 		
/******/ 							// start chunk loading
/******/ 							var url = __webpack_require__.p + __webpack_require__.u(chunkId);
/******/ 							// create error before stack unwound to get useful stacktrace later
/******/ 							var error = new Error();
/******/ 							var loadingEnded = (event) => {
/******/ 								if(__webpack_require__.o(installedChunks, chunkId)) {
/******/ 									installedChunkData = installedChunks[chunkId];
/******/ 									if(installedChunkData !== 0) installedChunks[chunkId] = undefined;
/******/ 									if(installedChunkData) {
/******/ 										var errorType = event && (event.type === 'load' ? 'missing' : event.type);
/******/ 										var realSrc = event && event.target && event.target.src;
/******/ 										error.message = 'Loading chunk ' + chunkId + ' failed.\n(' + errorType + ': ' + realSrc + ')';
/******/ 										error.name = 'ChunkLoadError';
/******/ 										error.type = errorType;
/******/ 										error.request = realSrc;
/******/ 										installedChunkData[1](error);
/******/ 									}
/******/ 								}
/******/ 							};
/******/ 							__webpack_require__.l(url, loadingEnded, "chunk-" + chunkId, chunkId);
/******/ 						}
/******/ 					}
/******/ 				}
/******/ 		};
/******/ 		
/******/ 		__webpack_require__.F.j = (chunkId) => {
/******/ 			if((!__webpack_require__.o(installedChunks, chunkId) || installedChunks[chunkId] === undefined) && true) {
/******/ 				installedChunks[chunkId] = null;
/******/ 				var link = document.createElement('link');
/******/ 		
/******/ 				if (__webpack_require__.nc) {
/******/ 					link.setAttribute("nonce", __webpack_require__.nc);
/******/ 				}
/******/ 				link.rel = "prefetch";
/******/ 				link.as = "script";
/******/ 				link.href = __webpack_require__.p + __webpack_require__.u(chunkId);
/******/ 				document.head.appendChild(link);
/******/ 			}
/******/ 		};
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		__webpack_require__.O.j = (chunkId) => (installedChunks[chunkId] === 0);
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId, i = 0;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				for(moduleId in moreModules) {
/******/ 					if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 						__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 					}
/******/ 				}
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(;i < chunkIds.length; i++) {
/******/ 				chunkId = chunkIds[i];
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 			return __webpack_require__.O(result);
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = self["webpackChunkstorefront"] = self["webpackChunkstorefront"] || [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(null, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/startup prefetch */
/******/ 	(() => {
/******/ 		__webpack_require__.O(0, [345], () => {
/******/ 			[316,746,766,91,378,29].map(__webpack_require__.E);
/******/ 		}, 5);
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be in strict mode.
(() => {
"use strict";

// EXTERNAL MODULE: ./src/helpers/debugHelper.js
var debugHelper = __webpack_require__(4194);
;// CONCATENATED MODULE: ./src/objects/window.js

/* harmony default export */ const objects_window = (() => {
  const getShopifyRoot = () => {
    if (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) {
      return window.Shopify.routes.root;
    } else {
      (0,debugHelper/* addDebugLog */.v)('shopify root not defined');
    }
  };
  const getFullLocale = () => {
    if (window.Shopify && window.Shopify.locale) {
      return simplifyLocale(window.Shopify.locale);
    } else {
      (0,debugHelper/* addDebugLog */.v)('Full locale not defined');
    }
  };
  const simplifyLocale = locale => {
    if (locale === 'nb' || locale === 'nn') {
      locale = 'no';
    }
    return locale;
  };
  const getLanguageFromLocale = () => {
    if (window.Shopify && window.Shopify.locale) {
      if (window.Shopify.locale.indexOf('-') >= 0) {
        const splitFullLocale = window.Shopify.locale.split('-');
        if (splitFullLocale.length === 2) {
          return simplifyLocale(splitFullLocale[0]);
        }
      }
      return simplifyLocale(window.Shopify.locale);
    } else {
      (0,debugHelper/* addDebugLog */.v)('Could not get language from locale');
    }
  };
  const getCountry = () => {
    if (window.Shopify && window.Shopify.country) {
      return window.Shopify.country;
    } else {
      (0,debugHelper/* addDebugLog */.v)('Country not defined');
    }
  };
  const getCurrencyCode = () => {
    if (window.Shopify && window.Shopify.currency) {
      return window.Shopify.currency.active;
    } else {
      (0,debugHelper/* addDebugLog */.v)('Currency code not defined');
    }
  };
  const getCurrencyRate = () => {
    if (window.Shopify && window.Shopify.currency) {
      return window.Shopify.currency.rate;
    } else {
      (0,debugHelper/* addDebugLog */.v)('Currency rate not defined');
    }
  };
  const getShopifyDomain = () => {
    if (window.Shopify && window.Shopify.shop) {
      return window.Shopify.shop;
    } else {
      (0,debugHelper/* addDebugLog */.v)('Currency rate not defined');
    }
  };
  return {
    getShopifyRoot,
    getFullLocale,
    getLanguageFromLocale,
    getCountry,
    getCurrencyCode,
    getCurrencyRate,
    getShopifyDomain
  };
});
// EXTERNAL MODULE: ./src/helpers/domHelpers.js
var domHelpers = __webpack_require__(6832);
;// CONCATENATED MODULE: ../../node_modules/i18next/dist/esm/i18next.js
const consoleLogger = {
  type: 'logger',
  log(args) {
    this.output('log', args);
  },
  warn(args) {
    this.output('warn', args);
  },
  error(args) {
    this.output('error', args);
  },
  output(type, args) {
    if (console && console[type]) console[type].apply(console, args);
  }
};
class Logger {
  constructor(concreteLogger) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    this.init(concreteLogger, options);
  }
  init(concreteLogger) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    this.prefix = options.prefix || 'i18next:';
    this.logger = concreteLogger || consoleLogger;
    this.options = options;
    this.debug = options.debug;
  }
  log() {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    return this.forward(args, 'log', '', true);
  }
  warn() {
    for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
      args[_key2] = arguments[_key2];
    }
    return this.forward(args, 'warn', '', true);
  }
  error() {
    for (var _len3 = arguments.length, args = new Array(_len3), _key3 = 0; _key3 < _len3; _key3++) {
      args[_key3] = arguments[_key3];
    }
    return this.forward(args, 'error', '');
  }
  deprecate() {
    for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) {
      args[_key4] = arguments[_key4];
    }
    return this.forward(args, 'warn', 'WARNING DEPRECATED: ', true);
  }
  forward(args, lvl, prefix, debugOnly) {
    if (debugOnly && !this.debug) return null;
    if (typeof args[0] === 'string') args[0] = `${prefix}${this.prefix} ${args[0]}`;
    return this.logger[lvl](args);
  }
  create(moduleName) {
    return new Logger(this.logger, {
      ...{
        prefix: `${this.prefix}:${moduleName}:`
      },
      ...this.options
    });
  }
  clone(options) {
    options = options || this.options;
    options.prefix = options.prefix || this.prefix;
    return new Logger(this.logger, options);
  }
}
var baseLogger = new Logger();

class EventEmitter {
  constructor() {
    this.observers = {};
  }
  on(events, listener) {
    events.split(' ').forEach(event => {
      this.observers[event] = this.observers[event] || [];
      this.observers[event].push(listener);
    });
    return this;
  }
  off(event, listener) {
    if (!this.observers[event]) return;
    if (!listener) {
      delete this.observers[event];
      return;
    }
    this.observers[event] = this.observers[event].filter(l => l !== listener);
  }
  emit(event) {
    for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      args[_key - 1] = arguments[_key];
    }
    if (this.observers[event]) {
      const cloned = [].concat(this.observers[event]);
      cloned.forEach(observer => {
        observer(...args);
      });
    }
    if (this.observers['*']) {
      const cloned = [].concat(this.observers['*']);
      cloned.forEach(observer => {
        observer.apply(observer, [event, ...args]);
      });
    }
  }
}

function defer() {
  let res;
  let rej;
  const promise = new Promise((resolve, reject) => {
    res = resolve;
    rej = reject;
  });
  promise.resolve = res;
  promise.reject = rej;
  return promise;
}
function makeString(object) {
  if (object == null) return '';
  return '' + object;
}
function copy(a, s, t) {
  a.forEach(m => {
    if (s[m]) t[m] = s[m];
  });
}
function getLastOfPath(object, path, Empty) {
  function cleanKey(key) {
    return key && key.indexOf('###') > -1 ? key.replace(/###/g, '.') : key;
  }
  function canNotTraverseDeeper() {
    return !object || typeof object === 'string';
  }
  const stack = typeof path !== 'string' ? [].concat(path) : path.split('.');
  while (stack.length > 1) {
    if (canNotTraverseDeeper()) return {};
    const key = cleanKey(stack.shift());
    if (!object[key] && Empty) object[key] = new Empty();
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      object = object[key];
    } else {
      object = {};
    }
  }
  if (canNotTraverseDeeper()) return {};
  return {
    obj: object,
    k: cleanKey(stack.shift())
  };
}
function setPath(object, path, newValue) {
  const {
    obj,
    k
  } = getLastOfPath(object, path, Object);
  obj[k] = newValue;
}
function pushPath(object, path, newValue, concat) {
  const {
    obj,
    k
  } = getLastOfPath(object, path, Object);
  obj[k] = obj[k] || [];
  if (concat) obj[k] = obj[k].concat(newValue);
  if (!concat) obj[k].push(newValue);
}
function getPath(object, path) {
  const {
    obj,
    k
  } = getLastOfPath(object, path);
  if (!obj) return undefined;
  return obj[k];
}
function getPathWithDefaults(data, defaultData, key) {
  const value = getPath(data, key);
  if (value !== undefined) {
    return value;
  }
  return getPath(defaultData, key);
}
function deepExtend(target, source, overwrite) {
  for (const prop in source) {
    if (prop !== '__proto__' && prop !== 'constructor') {
      if (prop in target) {
        if (typeof target[prop] === 'string' || target[prop] instanceof String || typeof source[prop] === 'string' || source[prop] instanceof String) {
          if (overwrite) target[prop] = source[prop];
        } else {
          deepExtend(target[prop], source[prop], overwrite);
        }
      } else {
        target[prop] = source[prop];
      }
    }
  }
  return target;
}
function regexEscape(str) {
  return str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
}
var _entityMap = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;'
};
function i18next_escape(data) {
  if (typeof data === 'string') {
    return data.replace(/[&<>"'\/]/g, s => _entityMap[s]);
  }
  return data;
}
const chars = [' ', ',', '?', '!', ';'];
function looksLikeObjectPath(key, nsSeparator, keySeparator) {
  nsSeparator = nsSeparator || '';
  keySeparator = keySeparator || '';
  const possibleChars = chars.filter(c => nsSeparator.indexOf(c) < 0 && keySeparator.indexOf(c) < 0);
  if (possibleChars.length === 0) return true;
  const r = new RegExp(`(${possibleChars.map(c => c === '?' ? '\\?' : c).join('|')})`);
  let matched = !r.test(key);
  if (!matched) {
    const ki = key.indexOf(keySeparator);
    if (ki > 0 && !r.test(key.substring(0, ki))) {
      matched = true;
    }
  }
  return matched;
}
function deepFind(obj, path) {
  let keySeparator = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : '.';
  if (!obj) return undefined;
  if (obj[path]) return obj[path];
  const paths = path.split(keySeparator);
  let current = obj;
  for (let i = 0; i < paths.length; ++i) {
    if (!current) return undefined;
    if (typeof current[paths[i]] === 'string' && i + 1 < paths.length) {
      return undefined;
    }
    if (current[paths[i]] === undefined) {
      let j = 2;
      let p = paths.slice(i, i + j).join(keySeparator);
      let mix = current[p];
      while (mix === undefined && paths.length > i + j) {
        j++;
        p = paths.slice(i, i + j).join(keySeparator);
        mix = current[p];
      }
      if (mix === undefined) return undefined;
      if (mix === null) return null;
      if (path.endsWith(p)) {
        if (typeof mix === 'string') return mix;
        if (p && typeof mix[p] === 'string') return mix[p];
      }
      const joinedPath = paths.slice(i + j).join(keySeparator);
      if (joinedPath) return deepFind(mix, joinedPath, keySeparator);
      return undefined;
    }
    current = current[paths[i]];
  }
  return current;
}
function getCleanedCode(code) {
  if (code && code.indexOf('_') > 0) return code.replace('_', '-');
  return code;
}

class ResourceStore extends EventEmitter {
  constructor(data) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {
      ns: ['translation'],
      defaultNS: 'translation'
    };
    super();
    this.data = data || {};
    this.options = options;
    if (this.options.keySeparator === undefined) {
      this.options.keySeparator = '.';
    }
    if (this.options.ignoreJSONStructure === undefined) {
      this.options.ignoreJSONStructure = true;
    }
  }
  addNamespaces(ns) {
    if (this.options.ns.indexOf(ns) < 0) {
      this.options.ns.push(ns);
    }
  }
  removeNamespaces(ns) {
    const index = this.options.ns.indexOf(ns);
    if (index > -1) {
      this.options.ns.splice(index, 1);
    }
  }
  getResource(lng, ns, key) {
    let options = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
    const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
    const ignoreJSONStructure = options.ignoreJSONStructure !== undefined ? options.ignoreJSONStructure : this.options.ignoreJSONStructure;
    let path = [lng, ns];
    if (key && typeof key !== 'string') path = path.concat(key);
    if (key && typeof key === 'string') path = path.concat(keySeparator ? key.split(keySeparator) : key);
    if (lng.indexOf('.') > -1) {
      path = lng.split('.');
    }
    const result = getPath(this.data, path);
    if (result || !ignoreJSONStructure || typeof key !== 'string') return result;
    return deepFind(this.data && this.data[lng] && this.data[lng][ns], key, keySeparator);
  }
  addResource(lng, ns, key, value) {
    let options = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : {
      silent: false
    };
    const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
    let path = [lng, ns];
    if (key) path = path.concat(keySeparator ? key.split(keySeparator) : key);
    if (lng.indexOf('.') > -1) {
      path = lng.split('.');
      value = ns;
      ns = path[1];
    }
    this.addNamespaces(ns);
    setPath(this.data, path, value);
    if (!options.silent) this.emit('added', lng, ns, key, value);
  }
  addResources(lng, ns, resources) {
    let options = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {
      silent: false
    };
    for (const m in resources) {
      if (typeof resources[m] === 'string' || Object.prototype.toString.apply(resources[m]) === '[object Array]') this.addResource(lng, ns, m, resources[m], {
        silent: true
      });
    }
    if (!options.silent) this.emit('added', lng, ns, resources);
  }
  addResourceBundle(lng, ns, resources, deep, overwrite) {
    let options = arguments.length > 5 && arguments[5] !== undefined ? arguments[5] : {
      silent: false
    };
    let path = [lng, ns];
    if (lng.indexOf('.') > -1) {
      path = lng.split('.');
      deep = resources;
      resources = ns;
      ns = path[1];
    }
    this.addNamespaces(ns);
    let pack = getPath(this.data, path) || {};
    if (deep) {
      deepExtend(pack, resources, overwrite);
    } else {
      pack = {
        ...pack,
        ...resources
      };
    }
    setPath(this.data, path, pack);
    if (!options.silent) this.emit('added', lng, ns, resources);
  }
  removeResourceBundle(lng, ns) {
    if (this.hasResourceBundle(lng, ns)) {
      delete this.data[lng][ns];
    }
    this.removeNamespaces(ns);
    this.emit('removed', lng, ns);
  }
  hasResourceBundle(lng, ns) {
    return this.getResource(lng, ns) !== undefined;
  }
  getResourceBundle(lng, ns) {
    if (!ns) ns = this.options.defaultNS;
    if (this.options.compatibilityAPI === 'v1') return {
      ...{},
      ...this.getResource(lng, ns)
    };
    return this.getResource(lng, ns);
  }
  getDataByLanguage(lng) {
    return this.data[lng];
  }
  hasLanguageSomeTranslations(lng) {
    const data = this.getDataByLanguage(lng);
    const n = data && Object.keys(data) || [];
    return !!n.find(v => data[v] && Object.keys(data[v]).length > 0);
  }
  toJSON() {
    return this.data;
  }
}

var postProcessor = {
  processors: {},
  addPostProcessor(module) {
    this.processors[module.name] = module;
  },
  handle(processors, value, key, options, translator) {
    processors.forEach(processor => {
      if (this.processors[processor]) value = this.processors[processor].process(value, key, options, translator);
    });
    return value;
  }
};

const checkedLoadedFor = {};
class Translator extends EventEmitter {
  constructor(services) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    super();
    copy(['resourceStore', 'languageUtils', 'pluralResolver', 'interpolator', 'backendConnector', 'i18nFormat', 'utils'], services, this);
    this.options = options;
    if (this.options.keySeparator === undefined) {
      this.options.keySeparator = '.';
    }
    this.logger = baseLogger.create('translator');
  }
  changeLanguage(lng) {
    if (lng) this.language = lng;
  }
  exists(key) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {
      interpolation: {}
    };
    if (key === undefined || key === null) {
      return false;
    }
    const resolved = this.resolve(key, options);
    return resolved && resolved.res !== undefined;
  }
  extractFromKey(key, options) {
    let nsSeparator = options.nsSeparator !== undefined ? options.nsSeparator : this.options.nsSeparator;
    if (nsSeparator === undefined) nsSeparator = ':';
    const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
    let namespaces = options.ns || this.options.defaultNS || [];
    const wouldCheckForNsInKey = nsSeparator && key.indexOf(nsSeparator) > -1;
    const seemsNaturalLanguage = !this.options.userDefinedKeySeparator && !options.keySeparator && !this.options.userDefinedNsSeparator && !options.nsSeparator && !looksLikeObjectPath(key, nsSeparator, keySeparator);
    if (wouldCheckForNsInKey && !seemsNaturalLanguage) {
      const m = key.match(this.interpolator.nestingRegexp);
      if (m && m.length > 0) {
        return {
          key,
          namespaces
        };
      }
      const parts = key.split(nsSeparator);
      if (nsSeparator !== keySeparator || nsSeparator === keySeparator && this.options.ns.indexOf(parts[0]) > -1) namespaces = parts.shift();
      key = parts.join(keySeparator);
    }
    if (typeof namespaces === 'string') namespaces = [namespaces];
    return {
      key,
      namespaces
    };
  }
  translate(keys, options, lastKey) {
    if (typeof options !== 'object' && this.options.overloadTranslationOptionHandler) {
      options = this.options.overloadTranslationOptionHandler(arguments);
    }
    if (typeof options === 'object') options = {
      ...options
    };
    if (!options) options = {};
    if (keys === undefined || keys === null) return '';
    if (!Array.isArray(keys)) keys = [String(keys)];
    const returnDetails = options.returnDetails !== undefined ? options.returnDetails : this.options.returnDetails;
    const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
    const {
      key,
      namespaces
    } = this.extractFromKey(keys[keys.length - 1], options);
    const namespace = namespaces[namespaces.length - 1];
    const lng = options.lng || this.language;
    const appendNamespaceToCIMode = options.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
    if (lng && lng.toLowerCase() === 'cimode') {
      if (appendNamespaceToCIMode) {
        const nsSeparator = options.nsSeparator || this.options.nsSeparator;
        if (returnDetails) {
          return {
            res: `${namespace}${nsSeparator}${key}`,
            usedKey: key,
            exactUsedKey: key,
            usedLng: lng,
            usedNS: namespace,
            usedParams: this.getUsedParamsDetails(options)
          };
        }
        return `${namespace}${nsSeparator}${key}`;
      }
      if (returnDetails) {
        return {
          res: key,
          usedKey: key,
          exactUsedKey: key,
          usedLng: lng,
          usedNS: namespace,
          usedParams: this.getUsedParamsDetails(options)
        };
      }
      return key;
    }
    const resolved = this.resolve(keys, options);
    let res = resolved && resolved.res;
    const resUsedKey = resolved && resolved.usedKey || key;
    const resExactUsedKey = resolved && resolved.exactUsedKey || key;
    const resType = Object.prototype.toString.apply(res);
    const noObject = ['[object Number]', '[object Function]', '[object RegExp]'];
    const joinArrays = options.joinArrays !== undefined ? options.joinArrays : this.options.joinArrays;
    const handleAsObjectInI18nFormat = !this.i18nFormat || this.i18nFormat.handleAsObject;
    const handleAsObject = typeof res !== 'string' && typeof res !== 'boolean' && typeof res !== 'number';
    if (handleAsObjectInI18nFormat && res && handleAsObject && noObject.indexOf(resType) < 0 && !(typeof joinArrays === 'string' && resType === '[object Array]')) {
      if (!options.returnObjects && !this.options.returnObjects) {
        if (!this.options.returnedObjectHandler) {
          this.logger.warn('accessing an object - but returnObjects options is not enabled!');
        }
        const r = this.options.returnedObjectHandler ? this.options.returnedObjectHandler(resUsedKey, res, {
          ...options,
          ns: namespaces
        }) : `key '${key} (${this.language})' returned an object instead of string.`;
        if (returnDetails) {
          resolved.res = r;
          resolved.usedParams = this.getUsedParamsDetails(options);
          return resolved;
        }
        return r;
      }
      if (keySeparator) {
        const resTypeIsArray = resType === '[object Array]';
        const copy = resTypeIsArray ? [] : {};
        const newKeyToUse = resTypeIsArray ? resExactUsedKey : resUsedKey;
        for (const m in res) {
          if (Object.prototype.hasOwnProperty.call(res, m)) {
            const deepKey = `${newKeyToUse}${keySeparator}${m}`;
            copy[m] = this.translate(deepKey, {
              ...options,
              ...{
                joinArrays: false,
                ns: namespaces
              }
            });
            if (copy[m] === deepKey) copy[m] = res[m];
          }
        }
        res = copy;
      }
    } else if (handleAsObjectInI18nFormat && typeof joinArrays === 'string' && resType === '[object Array]') {
      res = res.join(joinArrays);
      if (res) res = this.extendTranslation(res, keys, options, lastKey);
    } else {
      let usedDefault = false;
      let usedKey = false;
      const needsPluralHandling = options.count !== undefined && typeof options.count !== 'string';
      const hasDefaultValue = Translator.hasDefaultValue(options);
      const defaultValueSuffix = needsPluralHandling ? this.pluralResolver.getSuffix(lng, options.count, options) : '';
      const defaultValueSuffixOrdinalFallback = options.ordinal && needsPluralHandling ? this.pluralResolver.getSuffix(lng, options.count, {
        ordinal: false
      }) : '';
      const defaultValue = options[`defaultValue${defaultValueSuffix}`] || options[`defaultValue${defaultValueSuffixOrdinalFallback}`] || options.defaultValue;
      if (!this.isValidLookup(res) && hasDefaultValue) {
        usedDefault = true;
        res = defaultValue;
      }
      if (!this.isValidLookup(res)) {
        usedKey = true;
        res = key;
      }
      const missingKeyNoValueFallbackToKey = options.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey;
      const resForMissing = missingKeyNoValueFallbackToKey && usedKey ? undefined : res;
      const updateMissing = hasDefaultValue && defaultValue !== res && this.options.updateMissing;
      if (usedKey || usedDefault || updateMissing) {
        this.logger.log(updateMissing ? 'updateKey' : 'missingKey', lng, namespace, key, updateMissing ? defaultValue : res);
        if (keySeparator) {
          const fk = this.resolve(key, {
            ...options,
            keySeparator: false
          });
          if (fk && fk.res) this.logger.warn('Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.');
        }
        let lngs = [];
        const fallbackLngs = this.languageUtils.getFallbackCodes(this.options.fallbackLng, options.lng || this.language);
        if (this.options.saveMissingTo === 'fallback' && fallbackLngs && fallbackLngs[0]) {
          for (let i = 0; i < fallbackLngs.length; i++) {
            lngs.push(fallbackLngs[i]);
          }
        } else if (this.options.saveMissingTo === 'all') {
          lngs = this.languageUtils.toResolveHierarchy(options.lng || this.language);
        } else {
          lngs.push(options.lng || this.language);
        }
        const send = (l, k, specificDefaultValue) => {
          const defaultForMissing = hasDefaultValue && specificDefaultValue !== res ? specificDefaultValue : resForMissing;
          if (this.options.missingKeyHandler) {
            this.options.missingKeyHandler(l, namespace, k, defaultForMissing, updateMissing, options);
          } else if (this.backendConnector && this.backendConnector.saveMissing) {
            this.backendConnector.saveMissing(l, namespace, k, defaultForMissing, updateMissing, options);
          }
          this.emit('missingKey', l, namespace, k, res);
        };
        if (this.options.saveMissing) {
          if (this.options.saveMissingPlurals && needsPluralHandling) {
            lngs.forEach(language => {
              this.pluralResolver.getSuffixes(language, options).forEach(suffix => {
                send([language], key + suffix, options[`defaultValue${suffix}`] || defaultValue);
              });
            });
          } else {
            send(lngs, key, defaultValue);
          }
        }
      }
      res = this.extendTranslation(res, keys, options, resolved, lastKey);
      if (usedKey && res === key && this.options.appendNamespaceToMissingKey) res = `${namespace}:${key}`;
      if ((usedKey || usedDefault) && this.options.parseMissingKeyHandler) {
        if (this.options.compatibilityAPI !== 'v1') {
          res = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${namespace}:${key}` : key, usedDefault ? res : undefined);
        } else {
          res = this.options.parseMissingKeyHandler(res);
        }
      }
    }
    if (returnDetails) {
      resolved.res = res;
      resolved.usedParams = this.getUsedParamsDetails(options);
      return resolved;
    }
    return res;
  }
  extendTranslation(res, key, options, resolved, lastKey) {
    var _this = this;
    if (this.i18nFormat && this.i18nFormat.parse) {
      res = this.i18nFormat.parse(res, {
        ...this.options.interpolation.defaultVariables,
        ...options
      }, options.lng || this.language || resolved.usedLng, resolved.usedNS, resolved.usedKey, {
        resolved
      });
    } else if (!options.skipInterpolation) {
      if (options.interpolation) this.interpolator.init({
        ...options,
        ...{
          interpolation: {
            ...this.options.interpolation,
            ...options.interpolation
          }
        }
      });
      const skipOnVariables = typeof res === 'string' && (options && options.interpolation && options.interpolation.skipOnVariables !== undefined ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
      let nestBef;
      if (skipOnVariables) {
        const nb = res.match(this.interpolator.nestingRegexp);
        nestBef = nb && nb.length;
      }
      let data = options.replace && typeof options.replace !== 'string' ? options.replace : options;
      if (this.options.interpolation.defaultVariables) data = {
        ...this.options.interpolation.defaultVariables,
        ...data
      };
      res = this.interpolator.interpolate(res, data, options.lng || this.language, options);
      if (skipOnVariables) {
        const na = res.match(this.interpolator.nestingRegexp);
        const nestAft = na && na.length;
        if (nestBef < nestAft) options.nest = false;
      }
      if (!options.lng && this.options.compatibilityAPI !== 'v1' && resolved && resolved.res) options.lng = resolved.usedLng;
      if (options.nest !== false) res = this.interpolator.nest(res, function () {
        for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
          args[_key] = arguments[_key];
        }
        if (lastKey && lastKey[0] === args[0] && !options.context) {
          _this.logger.warn(`It seems you are nesting recursively key: ${args[0]} in key: ${key[0]}`);
          return null;
        }
        return _this.translate(...args, key);
      }, options);
      if (options.interpolation) this.interpolator.reset();
    }
    const postProcess = options.postProcess || this.options.postProcess;
    const postProcessorNames = typeof postProcess === 'string' ? [postProcess] : postProcess;
    if (res !== undefined && res !== null && postProcessorNames && postProcessorNames.length && options.applyPostProcessor !== false) {
      res = postProcessor.handle(postProcessorNames, res, key, this.options && this.options.postProcessPassResolved ? {
        i18nResolved: {
          ...resolved,
          usedParams: this.getUsedParamsDetails(options)
        },
        ...options
      } : options, this);
    }
    return res;
  }
  resolve(keys) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    let found;
    let usedKey;
    let exactUsedKey;
    let usedLng;
    let usedNS;
    if (typeof keys === 'string') keys = [keys];
    keys.forEach(k => {
      if (this.isValidLookup(found)) return;
      const extracted = this.extractFromKey(k, options);
      const key = extracted.key;
      usedKey = key;
      let namespaces = extracted.namespaces;
      if (this.options.fallbackNS) namespaces = namespaces.concat(this.options.fallbackNS);
      const needsPluralHandling = options.count !== undefined && typeof options.count !== 'string';
      const needsZeroSuffixLookup = needsPluralHandling && !options.ordinal && options.count === 0 && this.pluralResolver.shouldUseIntlApi();
      const needsContextHandling = options.context !== undefined && (typeof options.context === 'string' || typeof options.context === 'number') && options.context !== '';
      const codes = options.lngs ? options.lngs : this.languageUtils.toResolveHierarchy(options.lng || this.language, options.fallbackLng);
      namespaces.forEach(ns => {
        if (this.isValidLookup(found)) return;
        usedNS = ns;
        if (!checkedLoadedFor[`${codes[0]}-${ns}`] && this.utils && this.utils.hasLoadedNamespace && !this.utils.hasLoadedNamespace(usedNS)) {
          checkedLoadedFor[`${codes[0]}-${ns}`] = true;
          this.logger.warn(`key "${usedKey}" for languages "${codes.join(', ')}" won't get resolved as namespace "${usedNS}" was not yet loaded`, 'This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!');
        }
        codes.forEach(code => {
          if (this.isValidLookup(found)) return;
          usedLng = code;
          const finalKeys = [key];
          if (this.i18nFormat && this.i18nFormat.addLookupKeys) {
            this.i18nFormat.addLookupKeys(finalKeys, key, code, ns, options);
          } else {
            let pluralSuffix;
            if (needsPluralHandling) pluralSuffix = this.pluralResolver.getSuffix(code, options.count, options);
            const zeroSuffix = `${this.options.pluralSeparator}zero`;
            const ordinalPrefix = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
            if (needsPluralHandling) {
              finalKeys.push(key + pluralSuffix);
              if (options.ordinal && pluralSuffix.indexOf(ordinalPrefix) === 0) {
                finalKeys.push(key + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
              }
              if (needsZeroSuffixLookup) {
                finalKeys.push(key + zeroSuffix);
              }
            }
            if (needsContextHandling) {
              const contextKey = `${key}${this.options.contextSeparator}${options.context}`;
              finalKeys.push(contextKey);
              if (needsPluralHandling) {
                finalKeys.push(contextKey + pluralSuffix);
                if (options.ordinal && pluralSuffix.indexOf(ordinalPrefix) === 0) {
                  finalKeys.push(contextKey + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                }
                if (needsZeroSuffixLookup) {
                  finalKeys.push(contextKey + zeroSuffix);
                }
              }
            }
          }
          let possibleKey;
          while (possibleKey = finalKeys.pop()) {
            if (!this.isValidLookup(found)) {
              exactUsedKey = possibleKey;
              found = this.getResource(code, ns, possibleKey, options);
            }
          }
        });
      });
    });
    return {
      res: found,
      usedKey,
      exactUsedKey,
      usedLng,
      usedNS
    };
  }
  isValidLookup(res) {
    return res !== undefined && !(!this.options.returnNull && res === null) && !(!this.options.returnEmptyString && res === '');
  }
  getResource(code, ns, key) {
    let options = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
    if (this.i18nFormat && this.i18nFormat.getResource) return this.i18nFormat.getResource(code, ns, key, options);
    return this.resourceStore.getResource(code, ns, key, options);
  }
  getUsedParamsDetails() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    const optionsKeys = ['defaultValue', 'ordinal', 'context', 'replace', 'lng', 'lngs', 'fallbackLng', 'ns', 'keySeparator', 'nsSeparator', 'returnObjects', 'returnDetails', 'joinArrays', 'postProcess', 'interpolation'];
    const useOptionsReplaceForData = options.replace && typeof options.replace !== 'string';
    let data = useOptionsReplaceForData ? options.replace : options;
    if (useOptionsReplaceForData && typeof options.count !== 'undefined') {
      data.count = options.count;
    }
    if (this.options.interpolation.defaultVariables) {
      data = {
        ...this.options.interpolation.defaultVariables,
        ...data
      };
    }
    if (!useOptionsReplaceForData) {
      data = {
        ...data
      };
      for (const key of optionsKeys) {
        delete data[key];
      }
    }
    return data;
  }
  static hasDefaultValue(options) {
    const prefix = 'defaultValue';
    for (const option in options) {
      if (Object.prototype.hasOwnProperty.call(options, option) && prefix === option.substring(0, prefix.length) && undefined !== options[option]) {
        return true;
      }
    }
    return false;
  }
}

function capitalize(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}
class LanguageUtil {
  constructor(options) {
    this.options = options;
    this.supportedLngs = this.options.supportedLngs || false;
    this.logger = baseLogger.create('languageUtils');
  }
  getScriptPartFromCode(code) {
    code = getCleanedCode(code);
    if (!code || code.indexOf('-') < 0) return null;
    const p = code.split('-');
    if (p.length === 2) return null;
    p.pop();
    if (p[p.length - 1].toLowerCase() === 'x') return null;
    return this.formatLanguageCode(p.join('-'));
  }
  getLanguagePartFromCode(code) {
    code = getCleanedCode(code);
    if (!code || code.indexOf('-') < 0) return code;
    const p = code.split('-');
    return this.formatLanguageCode(p[0]);
  }
  formatLanguageCode(code) {
    if (typeof code === 'string' && code.indexOf('-') > -1) {
      const specialCases = ['hans', 'hant', 'latn', 'cyrl', 'cans', 'mong', 'arab'];
      let p = code.split('-');
      if (this.options.lowerCaseLng) {
        p = p.map(part => part.toLowerCase());
      } else if (p.length === 2) {
        p[0] = p[0].toLowerCase();
        p[1] = p[1].toUpperCase();
        if (specialCases.indexOf(p[1].toLowerCase()) > -1) p[1] = capitalize(p[1].toLowerCase());
      } else if (p.length === 3) {
        p[0] = p[0].toLowerCase();
        if (p[1].length === 2) p[1] = p[1].toUpperCase();
        if (p[0] !== 'sgn' && p[2].length === 2) p[2] = p[2].toUpperCase();
        if (specialCases.indexOf(p[1].toLowerCase()) > -1) p[1] = capitalize(p[1].toLowerCase());
        if (specialCases.indexOf(p[2].toLowerCase()) > -1) p[2] = capitalize(p[2].toLowerCase());
      }
      return p.join('-');
    }
    return this.options.cleanCode || this.options.lowerCaseLng ? code.toLowerCase() : code;
  }
  isSupportedCode(code) {
    if (this.options.load === 'languageOnly' || this.options.nonExplicitSupportedLngs) {
      code = this.getLanguagePartFromCode(code);
    }
    return !this.supportedLngs || !this.supportedLngs.length || this.supportedLngs.indexOf(code) > -1;
  }
  getBestMatchFromCodes(codes) {
    if (!codes) return null;
    let found;
    codes.forEach(code => {
      if (found) return;
      const cleanedLng = this.formatLanguageCode(code);
      if (!this.options.supportedLngs || this.isSupportedCode(cleanedLng)) found = cleanedLng;
    });
    if (!found && this.options.supportedLngs) {
      codes.forEach(code => {
        if (found) return;
        const lngOnly = this.getLanguagePartFromCode(code);
        if (this.isSupportedCode(lngOnly)) return found = lngOnly;
        found = this.options.supportedLngs.find(supportedLng => {
          if (supportedLng === lngOnly) return supportedLng;
          if (supportedLng.indexOf('-') < 0 && lngOnly.indexOf('-') < 0) return;
          if (supportedLng.indexOf(lngOnly) === 0) return supportedLng;
        });
      });
    }
    if (!found) found = this.getFallbackCodes(this.options.fallbackLng)[0];
    return found;
  }
  getFallbackCodes(fallbacks, code) {
    if (!fallbacks) return [];
    if (typeof fallbacks === 'function') fallbacks = fallbacks(code);
    if (typeof fallbacks === 'string') fallbacks = [fallbacks];
    if (Object.prototype.toString.apply(fallbacks) === '[object Array]') return fallbacks;
    if (!code) return fallbacks.default || [];
    let found = fallbacks[code];
    if (!found) found = fallbacks[this.getScriptPartFromCode(code)];
    if (!found) found = fallbacks[this.formatLanguageCode(code)];
    if (!found) found = fallbacks[this.getLanguagePartFromCode(code)];
    if (!found) found = fallbacks.default;
    return found || [];
  }
  toResolveHierarchy(code, fallbackCode) {
    const fallbackCodes = this.getFallbackCodes(fallbackCode || this.options.fallbackLng || [], code);
    const codes = [];
    const addCode = c => {
      if (!c) return;
      if (this.isSupportedCode(c)) {
        codes.push(c);
      } else {
        this.logger.warn(`rejecting language code not found in supportedLngs: ${c}`);
      }
    };
    if (typeof code === 'string' && (code.indexOf('-') > -1 || code.indexOf('_') > -1)) {
      if (this.options.load !== 'languageOnly') addCode(this.formatLanguageCode(code));
      if (this.options.load !== 'languageOnly' && this.options.load !== 'currentOnly') addCode(this.getScriptPartFromCode(code));
      if (this.options.load !== 'currentOnly') addCode(this.getLanguagePartFromCode(code));
    } else if (typeof code === 'string') {
      addCode(this.formatLanguageCode(code));
    }
    fallbackCodes.forEach(fc => {
      if (codes.indexOf(fc) < 0) addCode(this.formatLanguageCode(fc));
    });
    return codes;
  }
}

let sets = [{
  lngs: ['ach', 'ak', 'am', 'arn', 'br', 'fil', 'gun', 'ln', 'mfe', 'mg', 'mi', 'oc', 'pt', 'pt-BR', 'tg', 'tl', 'ti', 'tr', 'uz', 'wa'],
  nr: [1, 2],
  fc: 1
}, {
  lngs: ['af', 'an', 'ast', 'az', 'bg', 'bn', 'ca', 'da', 'de', 'dev', 'el', 'en', 'eo', 'es', 'et', 'eu', 'fi', 'fo', 'fur', 'fy', 'gl', 'gu', 'ha', 'hi', 'hu', 'hy', 'ia', 'it', 'kk', 'kn', 'ku', 'lb', 'mai', 'ml', 'mn', 'mr', 'nah', 'nap', 'nb', 'ne', 'nl', 'nn', 'no', 'nso', 'pa', 'pap', 'pms', 'ps', 'pt-PT', 'rm', 'sco', 'se', 'si', 'so', 'son', 'sq', 'sv', 'sw', 'ta', 'te', 'tk', 'ur', 'yo'],
  nr: [1, 2],
  fc: 2
}, {
  lngs: ['ay', 'bo', 'cgg', 'fa', 'ht', 'id', 'ja', 'jbo', 'ka', 'km', 'ko', 'ky', 'lo', 'ms', 'sah', 'su', 'th', 'tt', 'ug', 'vi', 'wo', 'zh'],
  nr: [1],
  fc: 3
}, {
  lngs: ['be', 'bs', 'cnr', 'dz', 'hr', 'ru', 'sr', 'uk'],
  nr: [1, 2, 5],
  fc: 4
}, {
  lngs: ['ar'],
  nr: [0, 1, 2, 3, 11, 100],
  fc: 5
}, {
  lngs: ['cs', 'sk'],
  nr: [1, 2, 5],
  fc: 6
}, {
  lngs: ['csb', 'pl'],
  nr: [1, 2, 5],
  fc: 7
}, {
  lngs: ['cy'],
  nr: [1, 2, 3, 8],
  fc: 8
}, {
  lngs: ['fr'],
  nr: [1, 2],
  fc: 9
}, {
  lngs: ['ga'],
  nr: [1, 2, 3, 7, 11],
  fc: 10
}, {
  lngs: ['gd'],
  nr: [1, 2, 3, 20],
  fc: 11
}, {
  lngs: ['is'],
  nr: [1, 2],
  fc: 12
}, {
  lngs: ['jv'],
  nr: [0, 1],
  fc: 13
}, {
  lngs: ['kw'],
  nr: [1, 2, 3, 4],
  fc: 14
}, {
  lngs: ['lt'],
  nr: [1, 2, 10],
  fc: 15
}, {
  lngs: ['lv'],
  nr: [1, 2, 0],
  fc: 16
}, {
  lngs: ['mk'],
  nr: [1, 2],
  fc: 17
}, {
  lngs: ['mnk'],
  nr: [0, 1, 2],
  fc: 18
}, {
  lngs: ['mt'],
  nr: [1, 2, 11, 20],
  fc: 19
}, {
  lngs: ['or'],
  nr: [2, 1],
  fc: 2
}, {
  lngs: ['ro'],
  nr: [1, 2, 20],
  fc: 20
}, {
  lngs: ['sl'],
  nr: [5, 1, 2, 3],
  fc: 21
}, {
  lngs: ['he', 'iw'],
  nr: [1, 2, 20, 21],
  fc: 22
}];
let _rulesPluralsTypes = {
  1: function (n) {
    return Number(n > 1);
  },
  2: function (n) {
    return Number(n != 1);
  },
  3: function (n) {
    return 0;
  },
  4: function (n) {
    return Number(n % 10 == 1 && n % 100 != 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2);
  },
  5: function (n) {
    return Number(n == 0 ? 0 : n == 1 ? 1 : n == 2 ? 2 : n % 100 >= 3 && n % 100 <= 10 ? 3 : n % 100 >= 11 ? 4 : 5);
  },
  6: function (n) {
    return Number(n == 1 ? 0 : n >= 2 && n <= 4 ? 1 : 2);
  },
  7: function (n) {
    return Number(n == 1 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2);
  },
  8: function (n) {
    return Number(n == 1 ? 0 : n == 2 ? 1 : n != 8 && n != 11 ? 2 : 3);
  },
  9: function (n) {
    return Number(n >= 2);
  },
  10: function (n) {
    return Number(n == 1 ? 0 : n == 2 ? 1 : n < 7 ? 2 : n < 11 ? 3 : 4);
  },
  11: function (n) {
    return Number(n == 1 || n == 11 ? 0 : n == 2 || n == 12 ? 1 : n > 2 && n < 20 ? 2 : 3);
  },
  12: function (n) {
    return Number(n % 10 != 1 || n % 100 == 11);
  },
  13: function (n) {
    return Number(n !== 0);
  },
  14: function (n) {
    return Number(n == 1 ? 0 : n == 2 ? 1 : n == 3 ? 2 : 3);
  },
  15: function (n) {
    return Number(n % 10 == 1 && n % 100 != 11 ? 0 : n % 10 >= 2 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2);
  },
  16: function (n) {
    return Number(n % 10 == 1 && n % 100 != 11 ? 0 : n !== 0 ? 1 : 2);
  },
  17: function (n) {
    return Number(n == 1 || n % 10 == 1 && n % 100 != 11 ? 0 : 1);
  },
  18: function (n) {
    return Number(n == 0 ? 0 : n == 1 ? 1 : 2);
  },
  19: function (n) {
    return Number(n == 1 ? 0 : n == 0 || n % 100 > 1 && n % 100 < 11 ? 1 : n % 100 > 10 && n % 100 < 20 ? 2 : 3);
  },
  20: function (n) {
    return Number(n == 1 ? 0 : n == 0 || n % 100 > 0 && n % 100 < 20 ? 1 : 2);
  },
  21: function (n) {
    return Number(n % 100 == 1 ? 1 : n % 100 == 2 ? 2 : n % 100 == 3 || n % 100 == 4 ? 3 : 0);
  },
  22: function (n) {
    return Number(n == 1 ? 0 : n == 2 ? 1 : (n < 0 || n > 10) && n % 10 == 0 ? 2 : 3);
  }
};
const nonIntlVersions = ['v1', 'v2', 'v3'];
const intlVersions = ['v4'];
const suffixesOrder = {
  zero: 0,
  one: 1,
  two: 2,
  few: 3,
  many: 4,
  other: 5
};
function createRules() {
  const rules = {};
  sets.forEach(set => {
    set.lngs.forEach(l => {
      rules[l] = {
        numbers: set.nr,
        plurals: _rulesPluralsTypes[set.fc]
      };
    });
  });
  return rules;
}
class PluralResolver {
  constructor(languageUtils) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    this.languageUtils = languageUtils;
    this.options = options;
    this.logger = baseLogger.create('pluralResolver');
    if ((!this.options.compatibilityJSON || intlVersions.includes(this.options.compatibilityJSON)) && (typeof Intl === 'undefined' || !Intl.PluralRules)) {
      this.options.compatibilityJSON = 'v3';
      this.logger.error('Your environment seems not to be Intl API compatible, use an Intl.PluralRules polyfill. Will fallback to the compatibilityJSON v3 format handling.');
    }
    this.rules = createRules();
  }
  addRule(lng, obj) {
    this.rules[lng] = obj;
  }
  getRule(code) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    if (this.shouldUseIntlApi()) {
      try {
        return new Intl.PluralRules(getCleanedCode(code), {
          type: options.ordinal ? 'ordinal' : 'cardinal'
        });
      } catch (err) {
        return;
      }
    }
    return this.rules[code] || this.rules[this.languageUtils.getLanguagePartFromCode(code)];
  }
  needsPlural(code) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    const rule = this.getRule(code, options);
    if (this.shouldUseIntlApi()) {
      return rule && rule.resolvedOptions().pluralCategories.length > 1;
    }
    return rule && rule.numbers.length > 1;
  }
  getPluralFormsOfKey(code, key) {
    let options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    return this.getSuffixes(code, options).map(suffix => `${key}${suffix}`);
  }
  getSuffixes(code) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    const rule = this.getRule(code, options);
    if (!rule) {
      return [];
    }
    if (this.shouldUseIntlApi()) {
      return rule.resolvedOptions().pluralCategories.sort((pluralCategory1, pluralCategory2) => suffixesOrder[pluralCategory1] - suffixesOrder[pluralCategory2]).map(pluralCategory => `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ''}${pluralCategory}`);
    }
    return rule.numbers.map(number => this.getSuffix(code, number, options));
  }
  getSuffix(code, count) {
    let options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    const rule = this.getRule(code, options);
    if (rule) {
      if (this.shouldUseIntlApi()) {
        return `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ''}${rule.select(count)}`;
      }
      return this.getSuffixRetroCompatible(rule, count);
    }
    this.logger.warn(`no plural rule found for: ${code}`);
    return '';
  }
  getSuffixRetroCompatible(rule, count) {
    const idx = rule.noAbs ? rule.plurals(count) : rule.plurals(Math.abs(count));
    let suffix = rule.numbers[idx];
    if (this.options.simplifyPluralSuffix && rule.numbers.length === 2 && rule.numbers[0] === 1) {
      if (suffix === 2) {
        suffix = 'plural';
      } else if (suffix === 1) {
        suffix = '';
      }
    }
    const returnSuffix = () => this.options.prepend && suffix.toString() ? this.options.prepend + suffix.toString() : suffix.toString();
    if (this.options.compatibilityJSON === 'v1') {
      if (suffix === 1) return '';
      if (typeof suffix === 'number') return `_plural_${suffix.toString()}`;
      return returnSuffix();
    } else if (this.options.compatibilityJSON === 'v2') {
      return returnSuffix();
    } else if (this.options.simplifyPluralSuffix && rule.numbers.length === 2 && rule.numbers[0] === 1) {
      return returnSuffix();
    }
    return this.options.prepend && idx.toString() ? this.options.prepend + idx.toString() : idx.toString();
  }
  shouldUseIntlApi() {
    return !nonIntlVersions.includes(this.options.compatibilityJSON);
  }
}

function deepFindWithDefaults(data, defaultData, key) {
  let keySeparator = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : '.';
  let ignoreJSONStructure = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : true;
  let path = getPathWithDefaults(data, defaultData, key);
  if (!path && ignoreJSONStructure && typeof key === 'string') {
    path = deepFind(data, key, keySeparator);
    if (path === undefined) path = deepFind(defaultData, key, keySeparator);
  }
  return path;
}
class Interpolator {
  constructor() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    this.logger = baseLogger.create('interpolator');
    this.options = options;
    this.format = options.interpolation && options.interpolation.format || (value => value);
    this.init(options);
  }
  init() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    if (!options.interpolation) options.interpolation = {
      escapeValue: true
    };
    const iOpts = options.interpolation;
    this.escape = iOpts.escape !== undefined ? iOpts.escape : i18next_escape;
    this.escapeValue = iOpts.escapeValue !== undefined ? iOpts.escapeValue : true;
    this.useRawValueToEscape = iOpts.useRawValueToEscape !== undefined ? iOpts.useRawValueToEscape : false;
    this.prefix = iOpts.prefix ? regexEscape(iOpts.prefix) : iOpts.prefixEscaped || '{{';
    this.suffix = iOpts.suffix ? regexEscape(iOpts.suffix) : iOpts.suffixEscaped || '}}';
    this.formatSeparator = iOpts.formatSeparator ? iOpts.formatSeparator : iOpts.formatSeparator || ',';
    this.unescapePrefix = iOpts.unescapeSuffix ? '' : iOpts.unescapePrefix || '-';
    this.unescapeSuffix = this.unescapePrefix ? '' : iOpts.unescapeSuffix || '';
    this.nestingPrefix = iOpts.nestingPrefix ? regexEscape(iOpts.nestingPrefix) : iOpts.nestingPrefixEscaped || regexEscape('$t(');
    this.nestingSuffix = iOpts.nestingSuffix ? regexEscape(iOpts.nestingSuffix) : iOpts.nestingSuffixEscaped || regexEscape(')');
    this.nestingOptionsSeparator = iOpts.nestingOptionsSeparator ? iOpts.nestingOptionsSeparator : iOpts.nestingOptionsSeparator || ',';
    this.maxReplaces = iOpts.maxReplaces ? iOpts.maxReplaces : 1000;
    this.alwaysFormat = iOpts.alwaysFormat !== undefined ? iOpts.alwaysFormat : false;
    this.resetRegExp();
  }
  reset() {
    if (this.options) this.init(this.options);
  }
  resetRegExp() {
    const regexpStr = `${this.prefix}(.+?)${this.suffix}`;
    this.regexp = new RegExp(regexpStr, 'g');
    const regexpUnescapeStr = `${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`;
    this.regexpUnescape = new RegExp(regexpUnescapeStr, 'g');
    const nestingRegexpStr = `${this.nestingPrefix}(.+?)${this.nestingSuffix}`;
    this.nestingRegexp = new RegExp(nestingRegexpStr, 'g');
  }
  interpolate(str, data, lng, options) {
    let match;
    let value;
    let replaces;
    const defaultData = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {};
    function regexSafe(val) {
      return val.replace(/\$/g, '$$$$');
    }
    const handleFormat = key => {
      if (key.indexOf(this.formatSeparator) < 0) {
        const path = deepFindWithDefaults(data, defaultData, key, this.options.keySeparator, this.options.ignoreJSONStructure);
        return this.alwaysFormat ? this.format(path, undefined, lng, {
          ...options,
          ...data,
          interpolationkey: key
        }) : path;
      }
      const p = key.split(this.formatSeparator);
      const k = p.shift().trim();
      const f = p.join(this.formatSeparator).trim();
      return this.format(deepFindWithDefaults(data, defaultData, k, this.options.keySeparator, this.options.ignoreJSONStructure), f, lng, {
        ...options,
        ...data,
        interpolationkey: k
      });
    };
    this.resetRegExp();
    const missingInterpolationHandler = options && options.missingInterpolationHandler || this.options.missingInterpolationHandler;
    const skipOnVariables = options && options.interpolation && options.interpolation.skipOnVariables !== undefined ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
    const todos = [{
      regex: this.regexpUnescape,
      safeValue: val => regexSafe(val)
    }, {
      regex: this.regexp,
      safeValue: val => this.escapeValue ? regexSafe(this.escape(val)) : regexSafe(val)
    }];
    todos.forEach(todo => {
      replaces = 0;
      while (match = todo.regex.exec(str)) {
        const matchedVar = match[1].trim();
        value = handleFormat(matchedVar);
        if (value === undefined) {
          if (typeof missingInterpolationHandler === 'function') {
            const temp = missingInterpolationHandler(str, match, options);
            value = typeof temp === 'string' ? temp : '';
          } else if (options && Object.prototype.hasOwnProperty.call(options, matchedVar)) {
            value = '';
          } else if (skipOnVariables) {
            value = match[0];
            continue;
          } else {
            this.logger.warn(`missed to pass in variable ${matchedVar} for interpolating ${str}`);
            value = '';
          }
        } else if (typeof value !== 'string' && !this.useRawValueToEscape) {
          value = makeString(value);
        }
        const safeValue = todo.safeValue(value);
        str = str.replace(match[0], safeValue);
        if (skipOnVariables) {
          todo.regex.lastIndex += value.length;
          todo.regex.lastIndex -= match[0].length;
        } else {
          todo.regex.lastIndex = 0;
        }
        replaces++;
        if (replaces >= this.maxReplaces) {
          break;
        }
      }
    });
    return str;
  }
  nest(str, fc) {
    let options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    let match;
    let value;
    let clonedOptions;
    function handleHasOptions(key, inheritedOptions) {
      const sep = this.nestingOptionsSeparator;
      if (key.indexOf(sep) < 0) return key;
      const c = key.split(new RegExp(`${sep}[ ]*{`));
      let optionsString = `{${c[1]}`;
      key = c[0];
      optionsString = this.interpolate(optionsString, clonedOptions);
      const matchedSingleQuotes = optionsString.match(/'/g);
      const matchedDoubleQuotes = optionsString.match(/"/g);
      if (matchedSingleQuotes && matchedSingleQuotes.length % 2 === 0 && !matchedDoubleQuotes || matchedDoubleQuotes.length % 2 !== 0) {
        optionsString = optionsString.replace(/'/g, '"');
      }
      try {
        clonedOptions = JSON.parse(optionsString);
        if (inheritedOptions) clonedOptions = {
          ...inheritedOptions,
          ...clonedOptions
        };
      } catch (e) {
        this.logger.warn(`failed parsing options string in nesting for key ${key}`, e);
        return `${key}${sep}${optionsString}`;
      }
      delete clonedOptions.defaultValue;
      return key;
    }
    while (match = this.nestingRegexp.exec(str)) {
      let formatters = [];
      clonedOptions = {
        ...options
      };
      clonedOptions = clonedOptions.replace && typeof clonedOptions.replace !== 'string' ? clonedOptions.replace : clonedOptions;
      clonedOptions.applyPostProcessor = false;
      delete clonedOptions.defaultValue;
      let doReduce = false;
      if (match[0].indexOf(this.formatSeparator) !== -1 && !/{.*}/.test(match[1])) {
        const r = match[1].split(this.formatSeparator).map(elem => elem.trim());
        match[1] = r.shift();
        formatters = r;
        doReduce = true;
      }
      value = fc(handleHasOptions.call(this, match[1].trim(), clonedOptions), clonedOptions);
      if (value && match[0] === str && typeof value !== 'string') return value;
      if (typeof value !== 'string') value = makeString(value);
      if (!value) {
        this.logger.warn(`missed to resolve ${match[1]} for nesting ${str}`);
        value = '';
      }
      if (doReduce) {
        value = formatters.reduce((v, f) => this.format(v, f, options.lng, {
          ...options,
          interpolationkey: match[1].trim()
        }), value.trim());
      }
      str = str.replace(match[0], value);
      this.regexp.lastIndex = 0;
    }
    return str;
  }
}

function parseFormatStr(formatStr) {
  let formatName = formatStr.toLowerCase().trim();
  const formatOptions = {};
  if (formatStr.indexOf('(') > -1) {
    const p = formatStr.split('(');
    formatName = p[0].toLowerCase().trim();
    const optStr = p[1].substring(0, p[1].length - 1);
    if (formatName === 'currency' && optStr.indexOf(':') < 0) {
      if (!formatOptions.currency) formatOptions.currency = optStr.trim();
    } else if (formatName === 'relativetime' && optStr.indexOf(':') < 0) {
      if (!formatOptions.range) formatOptions.range = optStr.trim();
    } else {
      const opts = optStr.split(';');
      opts.forEach(opt => {
        if (!opt) return;
        const [key, ...rest] = opt.split(':');
        const val = rest.join(':').trim().replace(/^'+|'+$/g, '');
        if (!formatOptions[key.trim()]) formatOptions[key.trim()] = val;
        if (val === 'false') formatOptions[key.trim()] = false;
        if (val === 'true') formatOptions[key.trim()] = true;
        if (!isNaN(val)) formatOptions[key.trim()] = parseInt(val, 10);
      });
    }
  }
  return {
    formatName,
    formatOptions
  };
}
function createCachedFormatter(fn) {
  const cache = {};
  return function invokeFormatter(val, lng, options) {
    const key = lng + JSON.stringify(options);
    let formatter = cache[key];
    if (!formatter) {
      formatter = fn(getCleanedCode(lng), options);
      cache[key] = formatter;
    }
    return formatter(val);
  };
}
class Formatter {
  constructor() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    this.logger = baseLogger.create('formatter');
    this.options = options;
    this.formats = {
      number: createCachedFormatter((lng, opt) => {
        const formatter = new Intl.NumberFormat(lng, {
          ...opt
        });
        return val => formatter.format(val);
      }),
      currency: createCachedFormatter((lng, opt) => {
        const formatter = new Intl.NumberFormat(lng, {
          ...opt,
          style: 'currency'
        });
        return val => formatter.format(val);
      }),
      datetime: createCachedFormatter((lng, opt) => {
        const formatter = new Intl.DateTimeFormat(lng, {
          ...opt
        });
        return val => formatter.format(val);
      }),
      relativetime: createCachedFormatter((lng, opt) => {
        const formatter = new Intl.RelativeTimeFormat(lng, {
          ...opt
        });
        return val => formatter.format(val, opt.range || 'day');
      }),
      list: createCachedFormatter((lng, opt) => {
        const formatter = new Intl.ListFormat(lng, {
          ...opt
        });
        return val => formatter.format(val);
      })
    };
    this.init(options);
  }
  init(services) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {
      interpolation: {}
    };
    const iOpts = options.interpolation;
    this.formatSeparator = iOpts.formatSeparator ? iOpts.formatSeparator : iOpts.formatSeparator || ',';
  }
  add(name, fc) {
    this.formats[name.toLowerCase().trim()] = fc;
  }
  addCached(name, fc) {
    this.formats[name.toLowerCase().trim()] = createCachedFormatter(fc);
  }
  format(value, format, lng) {
    let options = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
    const formats = format.split(this.formatSeparator);
    const result = formats.reduce((mem, f) => {
      const {
        formatName,
        formatOptions
      } = parseFormatStr(f);
      if (this.formats[formatName]) {
        let formatted = mem;
        try {
          const valOptions = options && options.formatParams && options.formatParams[options.interpolationkey] || {};
          const l = valOptions.locale || valOptions.lng || options.locale || options.lng || lng;
          formatted = this.formats[formatName](mem, l, {
            ...formatOptions,
            ...options,
            ...valOptions
          });
        } catch (error) {
          this.logger.warn(error);
        }
        return formatted;
      } else {
        this.logger.warn(`there was no format function for ${formatName}`);
      }
      return mem;
    }, value);
    return result;
  }
}

function removePending(q, name) {
  if (q.pending[name] !== undefined) {
    delete q.pending[name];
    q.pendingCount--;
  }
}
class Connector extends EventEmitter {
  constructor(backend, store, services) {
    let options = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
    super();
    this.backend = backend;
    this.store = store;
    this.services = services;
    this.languageUtils = services.languageUtils;
    this.options = options;
    this.logger = baseLogger.create('backendConnector');
    this.waitingReads = [];
    this.maxParallelReads = options.maxParallelReads || 10;
    this.readingCalls = 0;
    this.maxRetries = options.maxRetries >= 0 ? options.maxRetries : 5;
    this.retryTimeout = options.retryTimeout >= 1 ? options.retryTimeout : 350;
    this.state = {};
    this.queue = [];
    if (this.backend && this.backend.init) {
      this.backend.init(services, options.backend, options);
    }
  }
  queueLoad(languages, namespaces, options, callback) {
    const toLoad = {};
    const pending = {};
    const toLoadLanguages = {};
    const toLoadNamespaces = {};
    languages.forEach(lng => {
      let hasAllNamespaces = true;
      namespaces.forEach(ns => {
        const name = `${lng}|${ns}`;
        if (!options.reload && this.store.hasResourceBundle(lng, ns)) {
          this.state[name] = 2;
        } else if (this.state[name] < 0) ; else if (this.state[name] === 1) {
          if (pending[name] === undefined) pending[name] = true;
        } else {
          this.state[name] = 1;
          hasAllNamespaces = false;
          if (pending[name] === undefined) pending[name] = true;
          if (toLoad[name] === undefined) toLoad[name] = true;
          if (toLoadNamespaces[ns] === undefined) toLoadNamespaces[ns] = true;
        }
      });
      if (!hasAllNamespaces) toLoadLanguages[lng] = true;
    });
    if (Object.keys(toLoad).length || Object.keys(pending).length) {
      this.queue.push({
        pending,
        pendingCount: Object.keys(pending).length,
        loaded: {},
        errors: [],
        callback
      });
    }
    return {
      toLoad: Object.keys(toLoad),
      pending: Object.keys(pending),
      toLoadLanguages: Object.keys(toLoadLanguages),
      toLoadNamespaces: Object.keys(toLoadNamespaces)
    };
  }
  loaded(name, err, data) {
    const s = name.split('|');
    const lng = s[0];
    const ns = s[1];
    if (err) this.emit('failedLoading', lng, ns, err);
    if (data) {
      this.store.addResourceBundle(lng, ns, data);
    }
    this.state[name] = err ? -1 : 2;
    const loaded = {};
    this.queue.forEach(q => {
      pushPath(q.loaded, [lng], ns);
      removePending(q, name);
      if (err) q.errors.push(err);
      if (q.pendingCount === 0 && !q.done) {
        Object.keys(q.loaded).forEach(l => {
          if (!loaded[l]) loaded[l] = {};
          const loadedKeys = q.loaded[l];
          if (loadedKeys.length) {
            loadedKeys.forEach(n => {
              if (loaded[l][n] === undefined) loaded[l][n] = true;
            });
          }
        });
        q.done = true;
        if (q.errors.length) {
          q.callback(q.errors);
        } else {
          q.callback();
        }
      }
    });
    this.emit('loaded', loaded);
    this.queue = this.queue.filter(q => !q.done);
  }
  read(lng, ns, fcName) {
    let tried = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 0;
    let wait = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : this.retryTimeout;
    let callback = arguments.length > 5 ? arguments[5] : undefined;
    if (!lng.length) return callback(null, {});
    if (this.readingCalls >= this.maxParallelReads) {
      this.waitingReads.push({
        lng,
        ns,
        fcName,
        tried,
        wait,
        callback
      });
      return;
    }
    this.readingCalls++;
    const resolver = (err, data) => {
      this.readingCalls--;
      if (this.waitingReads.length > 0) {
        const next = this.waitingReads.shift();
        this.read(next.lng, next.ns, next.fcName, next.tried, next.wait, next.callback);
      }
      if (err && data && tried < this.maxRetries) {
        setTimeout(() => {
          this.read.call(this, lng, ns, fcName, tried + 1, wait * 2, callback);
        }, wait);
        return;
      }
      callback(err, data);
    };
    const fc = this.backend[fcName].bind(this.backend);
    if (fc.length === 2) {
      try {
        const r = fc(lng, ns);
        if (r && typeof r.then === 'function') {
          r.then(data => resolver(null, data)).catch(resolver);
        } else {
          resolver(null, r);
        }
      } catch (err) {
        resolver(err);
      }
      return;
    }
    return fc(lng, ns, resolver);
  }
  prepareLoading(languages, namespaces) {
    let options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    let callback = arguments.length > 3 ? arguments[3] : undefined;
    if (!this.backend) {
      this.logger.warn('No backend was added via i18next.use. Will not load resources.');
      return callback && callback();
    }
    if (typeof languages === 'string') languages = this.languageUtils.toResolveHierarchy(languages);
    if (typeof namespaces === 'string') namespaces = [namespaces];
    const toLoad = this.queueLoad(languages, namespaces, options, callback);
    if (!toLoad.toLoad.length) {
      if (!toLoad.pending.length) callback();
      return null;
    }
    toLoad.toLoad.forEach(name => {
      this.loadOne(name);
    });
  }
  load(languages, namespaces, callback) {
    this.prepareLoading(languages, namespaces, {}, callback);
  }
  reload(languages, namespaces, callback) {
    this.prepareLoading(languages, namespaces, {
      reload: true
    }, callback);
  }
  loadOne(name) {
    let prefix = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : '';
    const s = name.split('|');
    const lng = s[0];
    const ns = s[1];
    this.read(lng, ns, 'read', undefined, undefined, (err, data) => {
      if (err) this.logger.warn(`${prefix}loading namespace ${ns} for language ${lng} failed`, err);
      if (!err && data) this.logger.log(`${prefix}loaded namespace ${ns} for language ${lng}`, data);
      this.loaded(name, err, data);
    });
  }
  saveMissing(languages, namespace, key, fallbackValue, isUpdate) {
    let options = arguments.length > 5 && arguments[5] !== undefined ? arguments[5] : {};
    let clb = arguments.length > 6 && arguments[6] !== undefined ? arguments[6] : () => {};
    if (this.services.utils && this.services.utils.hasLoadedNamespace && !this.services.utils.hasLoadedNamespace(namespace)) {
      this.logger.warn(`did not save key "${key}" as the namespace "${namespace}" was not yet loaded`, 'This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!');
      return;
    }
    if (key === undefined || key === null || key === '') return;
    if (this.backend && this.backend.create) {
      const opts = {
        ...options,
        isUpdate
      };
      const fc = this.backend.create.bind(this.backend);
      if (fc.length < 6) {
        try {
          let r;
          if (fc.length === 5) {
            r = fc(languages, namespace, key, fallbackValue, opts);
          } else {
            r = fc(languages, namespace, key, fallbackValue);
          }
          if (r && typeof r.then === 'function') {
            r.then(data => clb(null, data)).catch(clb);
          } else {
            clb(null, r);
          }
        } catch (err) {
          clb(err);
        }
      } else {
        fc(languages, namespace, key, fallbackValue, clb, opts);
      }
    }
    if (!languages || !languages[0]) return;
    this.store.addResource(languages[0], namespace, key, fallbackValue);
  }
}

function get() {
  return {
    debug: false,
    initImmediate: true,
    ns: ['translation'],
    defaultNS: ['translation'],
    fallbackLng: ['dev'],
    fallbackNS: false,
    supportedLngs: false,
    nonExplicitSupportedLngs: false,
    load: 'all',
    preload: false,
    simplifyPluralSuffix: true,
    keySeparator: '.',
    nsSeparator: ':',
    pluralSeparator: '_',
    contextSeparator: '_',
    partialBundledLanguages: false,
    saveMissing: false,
    updateMissing: false,
    saveMissingTo: 'fallback',
    saveMissingPlurals: true,
    missingKeyHandler: false,
    missingInterpolationHandler: false,
    postProcess: false,
    postProcessPassResolved: false,
    returnNull: false,
    returnEmptyString: true,
    returnObjects: false,
    joinArrays: false,
    returnedObjectHandler: false,
    parseMissingKeyHandler: false,
    appendNamespaceToMissingKey: false,
    appendNamespaceToCIMode: false,
    overloadTranslationOptionHandler: function handle(args) {
      let ret = {};
      if (typeof args[1] === 'object') ret = args[1];
      if (typeof args[1] === 'string') ret.defaultValue = args[1];
      if (typeof args[2] === 'string') ret.tDescription = args[2];
      if (typeof args[2] === 'object' || typeof args[3] === 'object') {
        const options = args[3] || args[2];
        Object.keys(options).forEach(key => {
          ret[key] = options[key];
        });
      }
      return ret;
    },
    interpolation: {
      escapeValue: true,
      format: value => value,
      prefix: '{{',
      suffix: '}}',
      formatSeparator: ',',
      unescapePrefix: '-',
      nestingPrefix: '$t(',
      nestingSuffix: ')',
      nestingOptionsSeparator: ',',
      maxReplaces: 1000,
      skipOnVariables: true
    }
  };
}
function transformOptions(options) {
  if (typeof options.ns === 'string') options.ns = [options.ns];
  if (typeof options.fallbackLng === 'string') options.fallbackLng = [options.fallbackLng];
  if (typeof options.fallbackNS === 'string') options.fallbackNS = [options.fallbackNS];
  if (options.supportedLngs && options.supportedLngs.indexOf('cimode') < 0) {
    options.supportedLngs = options.supportedLngs.concat(['cimode']);
  }
  return options;
}

function noop() {}
function bindMemberFunctions(inst) {
  const mems = Object.getOwnPropertyNames(Object.getPrototypeOf(inst));
  mems.forEach(mem => {
    if (typeof inst[mem] === 'function') {
      inst[mem] = inst[mem].bind(inst);
    }
  });
}
class I18n extends EventEmitter {
  constructor() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    let callback = arguments.length > 1 ? arguments[1] : undefined;
    super();
    this.options = transformOptions(options);
    this.services = {};
    this.logger = baseLogger;
    this.modules = {
      external: []
    };
    bindMemberFunctions(this);
    if (callback && !this.isInitialized && !options.isClone) {
      if (!this.options.initImmediate) {
        this.init(options, callback);
        return this;
      }
      setTimeout(() => {
        this.init(options, callback);
      }, 0);
    }
  }
  init() {
    var _this = this;
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    let callback = arguments.length > 1 ? arguments[1] : undefined;
    if (typeof options === 'function') {
      callback = options;
      options = {};
    }
    if (!options.defaultNS && options.defaultNS !== false && options.ns) {
      if (typeof options.ns === 'string') {
        options.defaultNS = options.ns;
      } else if (options.ns.indexOf('translation') < 0) {
        options.defaultNS = options.ns[0];
      }
    }
    const defOpts = get();
    this.options = {
      ...defOpts,
      ...this.options,
      ...transformOptions(options)
    };
    if (this.options.compatibilityAPI !== 'v1') {
      this.options.interpolation = {
        ...defOpts.interpolation,
        ...this.options.interpolation
      };
    }
    if (options.keySeparator !== undefined) {
      this.options.userDefinedKeySeparator = options.keySeparator;
    }
    if (options.nsSeparator !== undefined) {
      this.options.userDefinedNsSeparator = options.nsSeparator;
    }
    function createClassOnDemand(ClassOrObject) {
      if (!ClassOrObject) return null;
      if (typeof ClassOrObject === 'function') return new ClassOrObject();
      return ClassOrObject;
    }
    if (!this.options.isClone) {
      if (this.modules.logger) {
        baseLogger.init(createClassOnDemand(this.modules.logger), this.options);
      } else {
        baseLogger.init(null, this.options);
      }
      let formatter;
      if (this.modules.formatter) {
        formatter = this.modules.formatter;
      } else if (typeof Intl !== 'undefined') {
        formatter = Formatter;
      }
      const lu = new LanguageUtil(this.options);
      this.store = new ResourceStore(this.options.resources, this.options);
      const s = this.services;
      s.logger = baseLogger;
      s.resourceStore = this.store;
      s.languageUtils = lu;
      s.pluralResolver = new PluralResolver(lu, {
        prepend: this.options.pluralSeparator,
        compatibilityJSON: this.options.compatibilityJSON,
        simplifyPluralSuffix: this.options.simplifyPluralSuffix
      });
      if (formatter && (!this.options.interpolation.format || this.options.interpolation.format === defOpts.interpolation.format)) {
        s.formatter = createClassOnDemand(formatter);
        s.formatter.init(s, this.options);
        this.options.interpolation.format = s.formatter.format.bind(s.formatter);
      }
      s.interpolator = new Interpolator(this.options);
      s.utils = {
        hasLoadedNamespace: this.hasLoadedNamespace.bind(this)
      };
      s.backendConnector = new Connector(createClassOnDemand(this.modules.backend), s.resourceStore, s, this.options);
      s.backendConnector.on('*', function (event) {
        for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
          args[_key - 1] = arguments[_key];
        }
        _this.emit(event, ...args);
      });
      if (this.modules.languageDetector) {
        s.languageDetector = createClassOnDemand(this.modules.languageDetector);
        if (s.languageDetector.init) s.languageDetector.init(s, this.options.detection, this.options);
      }
      if (this.modules.i18nFormat) {
        s.i18nFormat = createClassOnDemand(this.modules.i18nFormat);
        if (s.i18nFormat.init) s.i18nFormat.init(this);
      }
      this.translator = new Translator(this.services, this.options);
      this.translator.on('*', function (event) {
        for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
          args[_key2 - 1] = arguments[_key2];
        }
        _this.emit(event, ...args);
      });
      this.modules.external.forEach(m => {
        if (m.init) m.init(this);
      });
    }
    this.format = this.options.interpolation.format;
    if (!callback) callback = noop;
    if (this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
      const codes = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
      if (codes.length > 0 && codes[0] !== 'dev') this.options.lng = codes[0];
    }
    if (!this.services.languageDetector && !this.options.lng) {
      this.logger.warn('init: no languageDetector is used and no lng is defined');
    }
    const storeApi = ['getResource', 'hasResourceBundle', 'getResourceBundle', 'getDataByLanguage'];
    storeApi.forEach(fcName => {
      this[fcName] = function () {
        return _this.store[fcName](...arguments);
      };
    });
    const storeApiChained = ['addResource', 'addResources', 'addResourceBundle', 'removeResourceBundle'];
    storeApiChained.forEach(fcName => {
      this[fcName] = function () {
        _this.store[fcName](...arguments);
        return _this;
      };
    });
    const deferred = defer();
    const load = () => {
      const finish = (err, t) => {
        if (this.isInitialized && !this.initializedStoreOnce) this.logger.warn('init: i18next is already initialized. You should call init just once!');
        this.isInitialized = true;
        if (!this.options.isClone) this.logger.log('initialized', this.options);
        this.emit('initialized', this.options);
        deferred.resolve(t);
        callback(err, t);
      };
      if (this.languages && this.options.compatibilityAPI !== 'v1' && !this.isInitialized) return finish(null, this.t.bind(this));
      this.changeLanguage(this.options.lng, finish);
    };
    if (this.options.resources || !this.options.initImmediate) {
      load();
    } else {
      setTimeout(load, 0);
    }
    return deferred;
  }
  loadResources(language) {
    let callback = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : noop;
    let usedCallback = callback;
    const usedLng = typeof language === 'string' ? language : this.language;
    if (typeof language === 'function') usedCallback = language;
    if (!this.options.resources || this.options.partialBundledLanguages) {
      if (usedLng && usedLng.toLowerCase() === 'cimode' && (!this.options.preload || this.options.preload.length === 0)) return usedCallback();
      const toLoad = [];
      const append = lng => {
        if (!lng) return;
        if (lng === 'cimode') return;
        const lngs = this.services.languageUtils.toResolveHierarchy(lng);
        lngs.forEach(l => {
          if (l === 'cimode') return;
          if (toLoad.indexOf(l) < 0) toLoad.push(l);
        });
      };
      if (!usedLng) {
        const fallbacks = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
        fallbacks.forEach(l => append(l));
      } else {
        append(usedLng);
      }
      if (this.options.preload) {
        this.options.preload.forEach(l => append(l));
      }
      this.services.backendConnector.load(toLoad, this.options.ns, e => {
        if (!e && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
        usedCallback(e);
      });
    } else {
      usedCallback(null);
    }
  }
  reloadResources(lngs, ns, callback) {
    const deferred = defer();
    if (!lngs) lngs = this.languages;
    if (!ns) ns = this.options.ns;
    if (!callback) callback = noop;
    this.services.backendConnector.reload(lngs, ns, err => {
      deferred.resolve();
      callback(err);
    });
    return deferred;
  }
  use(module) {
    if (!module) throw new Error('You are passing an undefined module! Please check the object you are passing to i18next.use()');
    if (!module.type) throw new Error('You are passing a wrong module! Please check the object you are passing to i18next.use()');
    if (module.type === 'backend') {
      this.modules.backend = module;
    }
    if (module.type === 'logger' || module.log && module.warn && module.error) {
      this.modules.logger = module;
    }
    if (module.type === 'languageDetector') {
      this.modules.languageDetector = module;
    }
    if (module.type === 'i18nFormat') {
      this.modules.i18nFormat = module;
    }
    if (module.type === 'postProcessor') {
      postProcessor.addPostProcessor(module);
    }
    if (module.type === 'formatter') {
      this.modules.formatter = module;
    }
    if (module.type === '3rdParty') {
      this.modules.external.push(module);
    }
    return this;
  }
  setResolvedLanguage(l) {
    if (!l || !this.languages) return;
    if (['cimode', 'dev'].indexOf(l) > -1) return;
    for (let li = 0; li < this.languages.length; li++) {
      const lngInLngs = this.languages[li];
      if (['cimode', 'dev'].indexOf(lngInLngs) > -1) continue;
      if (this.store.hasLanguageSomeTranslations(lngInLngs)) {
        this.resolvedLanguage = lngInLngs;
        break;
      }
    }
  }
  changeLanguage(lng, callback) {
    var _this2 = this;
    this.isLanguageChangingTo = lng;
    const deferred = defer();
    this.emit('languageChanging', lng);
    const setLngProps = l => {
      this.language = l;
      this.languages = this.services.languageUtils.toResolveHierarchy(l);
      this.resolvedLanguage = undefined;
      this.setResolvedLanguage(l);
    };
    const done = (err, l) => {
      if (l) {
        setLngProps(l);
        this.translator.changeLanguage(l);
        this.isLanguageChangingTo = undefined;
        this.emit('languageChanged', l);
        this.logger.log('languageChanged', l);
      } else {
        this.isLanguageChangingTo = undefined;
      }
      deferred.resolve(function () {
        return _this2.t(...arguments);
      });
      if (callback) callback(err, function () {
        return _this2.t(...arguments);
      });
    };
    const setLng = lngs => {
      if (!lng && !lngs && this.services.languageDetector) lngs = [];
      const l = typeof lngs === 'string' ? lngs : this.services.languageUtils.getBestMatchFromCodes(lngs);
      if (l) {
        if (!this.language) {
          setLngProps(l);
        }
        if (!this.translator.language) this.translator.changeLanguage(l);
        if (this.services.languageDetector && this.services.languageDetector.cacheUserLanguage) this.services.languageDetector.cacheUserLanguage(l);
      }
      this.loadResources(l, err => {
        done(err, l);
      });
    };
    if (!lng && this.services.languageDetector && !this.services.languageDetector.async) {
      setLng(this.services.languageDetector.detect());
    } else if (!lng && this.services.languageDetector && this.services.languageDetector.async) {
      if (this.services.languageDetector.detect.length === 0) {
        this.services.languageDetector.detect().then(setLng);
      } else {
        this.services.languageDetector.detect(setLng);
      }
    } else {
      setLng(lng);
    }
    return deferred;
  }
  getFixedT(lng, ns, keyPrefix) {
    var _this3 = this;
    const fixedT = function (key, opts) {
      let options;
      if (typeof opts !== 'object') {
        for (var _len3 = arguments.length, rest = new Array(_len3 > 2 ? _len3 - 2 : 0), _key3 = 2; _key3 < _len3; _key3++) {
          rest[_key3 - 2] = arguments[_key3];
        }
        options = _this3.options.overloadTranslationOptionHandler([key, opts].concat(rest));
      } else {
        options = {
          ...opts
        };
      }
      options.lng = options.lng || fixedT.lng;
      options.lngs = options.lngs || fixedT.lngs;
      options.ns = options.ns || fixedT.ns;
      options.keyPrefix = options.keyPrefix || keyPrefix || fixedT.keyPrefix;
      const keySeparator = _this3.options.keySeparator || '.';
      let resultKey;
      if (options.keyPrefix && Array.isArray(key)) {
        resultKey = key.map(k => `${options.keyPrefix}${keySeparator}${k}`);
      } else {
        resultKey = options.keyPrefix ? `${options.keyPrefix}${keySeparator}${key}` : key;
      }
      return _this3.t(resultKey, options);
    };
    if (typeof lng === 'string') {
      fixedT.lng = lng;
    } else {
      fixedT.lngs = lng;
    }
    fixedT.ns = ns;
    fixedT.keyPrefix = keyPrefix;
    return fixedT;
  }
  t() {
    return this.translator && this.translator.translate(...arguments);
  }
  exists() {
    return this.translator && this.translator.exists(...arguments);
  }
  setDefaultNamespace(ns) {
    this.options.defaultNS = ns;
  }
  hasLoadedNamespace(ns) {
    let options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    if (!this.isInitialized) {
      this.logger.warn('hasLoadedNamespace: i18next was not initialized', this.languages);
      return false;
    }
    if (!this.languages || !this.languages.length) {
      this.logger.warn('hasLoadedNamespace: i18n.languages were undefined or empty', this.languages);
      return false;
    }
    const lng = options.lng || this.resolvedLanguage || this.languages[0];
    const fallbackLng = this.options ? this.options.fallbackLng : false;
    const lastLng = this.languages[this.languages.length - 1];
    if (lng.toLowerCase() === 'cimode') return true;
    const loadNotPending = (l, n) => {
      const loadState = this.services.backendConnector.state[`${l}|${n}`];
      return loadState === -1 || loadState === 2;
    };
    if (options.precheck) {
      const preResult = options.precheck(this, loadNotPending);
      if (preResult !== undefined) return preResult;
    }
    if (this.hasResourceBundle(lng, ns)) return true;
    if (!this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages) return true;
    if (loadNotPending(lng, ns) && (!fallbackLng || loadNotPending(lastLng, ns))) return true;
    return false;
  }
  loadNamespaces(ns, callback) {
    const deferred = defer();
    if (!this.options.ns) {
      if (callback) callback();
      return Promise.resolve();
    }
    if (typeof ns === 'string') ns = [ns];
    ns.forEach(n => {
      if (this.options.ns.indexOf(n) < 0) this.options.ns.push(n);
    });
    this.loadResources(err => {
      deferred.resolve();
      if (callback) callback(err);
    });
    return deferred;
  }
  loadLanguages(lngs, callback) {
    const deferred = defer();
    if (typeof lngs === 'string') lngs = [lngs];
    const preloaded = this.options.preload || [];
    const newLngs = lngs.filter(lng => preloaded.indexOf(lng) < 0);
    if (!newLngs.length) {
      if (callback) callback();
      return Promise.resolve();
    }
    this.options.preload = preloaded.concat(newLngs);
    this.loadResources(err => {
      deferred.resolve();
      if (callback) callback(err);
    });
    return deferred;
  }
  dir(lng) {
    if (!lng) lng = this.resolvedLanguage || (this.languages && this.languages.length > 0 ? this.languages[0] : this.language);
    if (!lng) return 'rtl';
    const rtlLngs = ['ar', 'shu', 'sqr', 'ssh', 'xaa', 'yhd', 'yud', 'aao', 'abh', 'abv', 'acm', 'acq', 'acw', 'acx', 'acy', 'adf', 'ads', 'aeb', 'aec', 'afb', 'ajp', 'apc', 'apd', 'arb', 'arq', 'ars', 'ary', 'arz', 'auz', 'avl', 'ayh', 'ayl', 'ayn', 'ayp', 'bbz', 'pga', 'he', 'iw', 'ps', 'pbt', 'pbu', 'pst', 'prp', 'prd', 'ug', 'ur', 'ydd', 'yds', 'yih', 'ji', 'yi', 'hbo', 'men', 'xmn', 'fa', 'jpr', 'peo', 'pes', 'prs', 'dv', 'sam', 'ckb'];
    const languageUtils = this.services && this.services.languageUtils || new LanguageUtil(get());
    return rtlLngs.indexOf(languageUtils.getLanguagePartFromCode(lng)) > -1 || lng.toLowerCase().indexOf('-arab') > 1 ? 'rtl' : 'ltr';
  }
  static createInstance() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    let callback = arguments.length > 1 ? arguments[1] : undefined;
    return new I18n(options, callback);
  }
  cloneInstance() {
    let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    let callback = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : noop;
    const forkResourceStore = options.forkResourceStore;
    if (forkResourceStore) delete options.forkResourceStore;
    const mergedOptions = {
      ...this.options,
      ...options,
      ...{
        isClone: true
      }
    };
    const clone = new I18n(mergedOptions);
    if (options.debug !== undefined || options.prefix !== undefined) {
      clone.logger = clone.logger.clone(options);
    }
    const membersToCopy = ['store', 'services', 'language'];
    membersToCopy.forEach(m => {
      clone[m] = this[m];
    });
    clone.services = {
      ...this.services
    };
    clone.services.utils = {
      hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone)
    };
    if (forkResourceStore) {
      clone.store = new ResourceStore(this.store.data, mergedOptions);
      clone.services.resourceStore = clone.store;
    }
    clone.translator = new Translator(clone.services, mergedOptions);
    clone.translator.on('*', function (event) {
      for (var _len4 = arguments.length, args = new Array(_len4 > 1 ? _len4 - 1 : 0), _key4 = 1; _key4 < _len4; _key4++) {
        args[_key4 - 1] = arguments[_key4];
      }
      clone.emit(event, ...args);
    });
    clone.init(mergedOptions, callback);
    clone.translator.options = mergedOptions;
    clone.translator.backendConnector.services.utils = {
      hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone)
    };
    return clone;
  }
  toJSON() {
    return {
      options: this.options,
      store: this.store,
      language: this.language,
      languages: this.languages,
      resolvedLanguage: this.resolvedLanguage
    };
  }
}
const instance = I18n.createInstance();
instance.createInstance = I18n.createInstance;

const createInstance = instance.createInstance;
const dir = instance.dir;
const init = instance.init;
const loadResources = instance.loadResources;
const reloadResources = instance.reloadResources;
const use = instance.use;
const changeLanguage = instance.changeLanguage;
const getFixedT = instance.getFixedT;
const t = instance.t;
const exists = instance.exists;
const setDefaultNamespace = instance.setDefaultNamespace;
const hasLoadedNamespace = instance.hasLoadedNamespace;
const loadNamespaces = instance.loadNamespaces;
const loadLanguages = instance.loadLanguages;



// EXTERNAL MODULE: ../../node_modules/react-i18next/dist/es/index.js + 15 modules
var es = __webpack_require__(8588);
;// CONCATENATED MODULE: ./src/utils/i18nUtils.js



/**
 * The default locale for the app.
 */
const DEFAULT_APP_LOCALE = "en";
const getInitObject = (windowWrapper, translations) => {
  return {
    debug: false,
    //process.env.NODE_ENV === "development",
    lng: windowWrapper.getFullLocale(),
    fallbackLng: DEFAULT_APP_LOCALE,
    supportedLngs: Object.keys(translations),
    resources: translations,
    interpolation: {
      // React escapes values by default
      escapeValue: false
    }
  };
};
async function initI18n(windowWrapper, translations) {
  return await instance.use(es/* initReactI18next */.Db).init({
    ...getInitObject(windowWrapper, translations),
    react: {
      // Wait for the locales to be loaded before rendering the app
      // instead of using a Suspense component
      useSuspense: false
    }
  }).then(t => {
    window.GIVY.t = t;
    return t;
  });
}
// EXTERNAL MODULE: ./src/helpers/shopifyStorefrontIdHelper.js
var shopifyStorefrontIdHelper = __webpack_require__(1908);
;// CONCATENATED MODULE: ./src/objects/settings.js

/* harmony default export */ const objects_settings = ((windowGivy, productShopifyData) => {
  const passesOr = (or, productData) => {
    switch (or.attribute) {
      case 'VENDOR':
        if (or.condition === 'EQUALS') {
          return productData.vendor === or.values[0];
        } else if (or.condition === 'DOES_NOT_EQUAL') {
          return productData.vendor !== or.values[0];
        }
        break;
      case 'TYPE':
        if (or.condition === 'EQUALS') {
          return productData.type === or.values[0];
        } else if (or.condition === 'DOES_NOT_EQUAL') {
          return productData.type !== or.values[0];
        }
        break;
      case 'TAG':
        if (or.condition === 'EQUALS') {
          let hasTag = false;
          productData.tags.forEach(tag => {
            if (tag === or.values[0]) {
              hasTag = true;
            }
          });
          return hasTag;
        } else if (or.condition === 'DOES_NOT_EQUAL') {
          let doesNotHaveTag = true;
          productData.tags.forEach(tag => {
            if (tag === or.values[0]) {
              doesNotHaveTag = false;
            }
          });
          return doesNotHaveTag;
        }
        break;
      case 'ALL_PRODUCTS_EXCEPT':
        let includesExcludedProduct = false;
        or.values.forEach(filterProductId => {
          if (filterProductId === (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(productData.id)) {
            includesExcludedProduct = true;
          }
        });
        return !includesExcludedProduct;
        break;
      case 'PRODUCTS':
        let includesProduct = false;
        or.values.forEach(filterProductId => {
          if (filterProductId === (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(productData.id)) {
            includesProduct = true;
          }
        });
        return includesProduct;
        break;
      case 'COLLECTIONS':
        let productInCollection = false;
        or.values.forEach(filterCollectionId => {
          productData.collections.edges.forEach(collection => {
            const productCollectionId = collection.node.id;
            if (filterCollectionId === (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(productCollectionId)) {
              productInCollection = true;
            }
          });
        });
        return productInCollection;
        break;
    }
    return false;
  };
  const passesAnd = (and, productData) => {
    let passesAnOr = false;
    and.ors.forEach(or => {
      if (passesOr(or, productData)) {
        passesAnOr = true;
      }
    });
    return passesAnOr;
  };
  const productMatchesGiftingFilter = productId => {
    const productData = productShopifyData.getProductDataById(productId);
    let passesAllAnds = true;
    window.GIVY.config.productGifting.settings.filters.forEach(and => {
      if (!passesAnd(and, productData)) {
        passesAllAnds = false;
      }
    });
    return passesAllAnds;
  };
  const customFunctionIsDefined = functionName => {
    return window && window.GIVY && window.GIVY.custom && typeof window.GIVY.custom[functionName] === 'function';
  };
  const getCustomFunction = functionName => {
    if (customFunctionIsDefined(functionName)) {
      return window.GIVY.custom[functionName];
    }
    return null;
  };
  const getGiftCardProductConfigWithProductId = productId => {
    if (window.GIVY.config.giftCards && window.GIVY.config.giftCards.products && window.GIVY.config.giftCards.products.length > 0) {
      let returnProductConfig = null;
      window.GIVY.config.giftCards.products.forEach(product => {
        if (productId === product.shopifyProductId) {
          returnProductConfig = product;
        }
      });
      return returnProductConfig;
    }
    return null;
  };
  const getGiftCardProductConfigWithCustomVariantId = customVariantId => {
    if (window.GIVY.config.giftCards && window.GIVY.config.giftCards.products && window.GIVY.config.giftCards.products.length > 0) {
      let returnProductConfig = null;
      window.GIVY.config.giftCards.products.forEach(product => {
        if (product.customAmountShopifyVariantId !== null && product.customAmountShopifyVariantId === customVariantId) {
          returnProductConfig = product;
        }
      });
      return returnProductConfig;
    }
    return null;
  };
  const getGiftCardAmountLimits = () => {
    if (windowGivy.config.giftCards && windowGivy.config.giftCards.giftCardAmountLimits) {
      return windowGivy.config.giftCards.giftCardAmountLimits;
    }
    return null;
  };
  const getShippingStrategy = () => {
    if (window.GIVY.config.productGifting) {
      return window.GIVY.config.productGifting.settings.shipping_strategy;
    }
    return null;
  };
  const getCountriesInMarket = () => {
    if (window.GIVY.config.productGifting && window.GIVY.config.productGifting.countries_in_market) {
      return window.GIVY.config.productGifting.countries_in_market;
    }
    return null;
  };
  if (customFunctionIsDefined('manipulateSettings')) {
    const customManipulateSettingsFunction = getCustomFunction('manipulateSettings');
    windowGivy = customManipulateSettingsFunction(windowGivy);
  }
  return {
    allowCustomGiftCardAmounts: productId => {
      if (windowGivy.config.giftCards && windowGivy.config.giftCards.products && windowGivy.config.giftCards.products.length > 0) {
        const giftCardProductConfig = getGiftCardProductConfigWithProductId(productId);
        if (giftCardProductConfig !== null) {
          return giftCardProductConfig.allowCustomAmounts;
        }
      }
      return false;
    },
    giftCardGiftingEnabled: () => {
      if (windowGivy.config.giftCards && windowGivy.config.giftCards.settings) {
        return windowGivy.config.giftCards.settings.enabled;
      }
      return false;
    },
    hideGiftCardAddToCartButton: () => {
      if (windowGivy.config.giftCards) {
        return windowGivy.config.giftCards.settings.hide_add_to_cart_button;
      }
      return false;
    },
    hideGiftedProductAddToCartButton: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.hide_add_to_cart_button;
      }
      return false;
    },
    productGiftingEnabled: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.enabled;
      }
      return false;
    },
    subscriptionGiftingEnabled: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.subscription_gifting_enabled;
      }
      return false;
    },
    hideOneTimeOptionForSubscriptions: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.hide_one_time_option_for_subscriptions;
      }
      return false;
    },
    subscriptionGiftingDefaultRegularRecurrences: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.initial_recurrence_count_regular;
      }
      return null;
    },
    subscriptionGiftingDefaultPrepaidRecurrences: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.initial_recurrence_count_prepaid;
      }
      return null;
    },
    subscriptionGiftingMinSelectableRecurrences: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.min_selectable_recurrence_count;
      }
      return null;
    },
    subscriptionGiftingMaxSelectableRecurrences: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.max_selectable_recurrence_count;
      }
      return null;
    },
    forceFallbackGetRateMethod: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.force_fallback_get_rate_method;
      }
      return null;
    },
    getInitiallySelectedSendMethod: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.initially_selected_send_method;
      }
      return null;
    },
    sellingPlanNameStructure: () => {
      if (windowGivy.config.productGifting) {
        return windowGivy.config.productGifting.settings.selling_plan_name_structure;
      }
      return null;
    },
    getCustomVariantId: productId => {
      if (windowGivy.config.giftCards && windowGivy.config.giftCards.products && windowGivy.config.giftCards.products.length > 0) {
        const giftCardProductConfig = getGiftCardProductConfigWithProductId(productId);
        if (giftCardProductConfig !== null) {
          return giftCardProductConfig.customAmountShopifyVariantId;
        }
      }
      return null;
    },
    getTranslations: () => {
      return window.GIVY.config.translations;
    },
    isGiftCardProduct: productId => {
      if (windowGivy.config.giftCards && windowGivy.config.giftCards.products && windowGivy.config.giftCards.products.length > 0) {
        const giftCardProductConfig = getGiftCardProductConfigWithProductId(productId);
        if (giftCardProductConfig !== null) {
          return giftCardProductConfig.shopifyProductId === productId;
        }
      }
      return false;
    },
    isCustomVariant: variantId => {
      if (windowGivy.config.giftCards && windowGivy.config.giftCards.products && windowGivy.config.giftCards.products.length > 0) {
        const giftCardProductConfig = getGiftCardProductConfigWithCustomVariantId(variantId);
        return giftCardProductConfig !== null;
      }
      return false;
    },
    productIsGiftable: productId => {
      return window.GIVY.config.productGifting && window.GIVY.config.productGifting.settings.giftable_products === 'ALL' || productMatchesGiftingFilter(productId);
    },
    giftingDisabledWhenNoInventory: () => {
      return window.GIVY.config.productGifting && window.GIVY.config.productGifting.settings.disabled_when_no_inventory === true;
    },
    getProductPageStyles: () => {
      if (window.GIVY.config.productPageStyles) {
        return window.GIVY.config.productPageStyles;
      }
      return null;
    },
    getTranslationFunction: () => {
      return window.GIVY.t;
    },
    getStyleSettingsGeneral: () => {
      return window.GIVY.config.styleSettingsGeneral;
    },
    getCustomAmountModalCustomCss: () => {
      if (window.GIVY.config.customCss) {
        return window.GIVY.config.customCss.custom_amount_modal ? window.GIVY.config.customCss.custom_amount_modal : '';
      }
      return '';
    },
    getGiftingModalCustomCss: () => {
      if (window.GIVY.config.customCss) {
        return window.GIVY.config.customCss.gifting_modal ? window.GIVY.config.customCss.gifting_modal : '';
      }
      return '';
    },
    getShopCurrency: () => {
      return window.GIVY.config.shopCurrency;
    },
    getShippingStrategy: getShippingStrategy,
    getCountriesInMarket: getCountriesInMarket,
    getFlatShippingRate: () => {
      if (window.GIVY.config.productGifting) {
        return window.GIVY.config.productGifting.settings.flat_shipping_rate;
      }
      return null;
    },
    getShippingRequired: () => {
      if (window.GIVY.config.productGifting) {
        if (getShippingStrategy() === 'LOCATION_BASED' || getShippingStrategy() === 'FLAT_RATE') {
          return window.GIVY.config.productGifting.settings.shipping_required;
        }
      }
      return null;
    },
    getDisplayFlatShippingRate: () => {
      if (window.GIVY.config.productGifting) {
        return window.GIVY.config.productGifting.settings.display_flat_shipping_rate;
      }
      return null;
    },
    getGiftedDiscountPercentage: () => {
      if (window.GIVY.config.productGifting && window.GIVY.config.productGifting.settings && typeof window.GIVY.config.productGifting.settings.gifted_discount_percentage === 'number') {
        return window.GIVY.config.productGifting.settings.gifted_discount_percentage;
      }
      return 0;
    },
    getGeneralSettings: () => {
      return window.GIVY.config.generalSettings;
    },
    getCustomMessageMaxLength: () => {
      if (window.GIVY.config.generalSettings && window.GIVY.config.generalSettings.custom_messages_max_length) {
        return window.GIVY.config.generalSettings.custom_messages_max_length;
      }
      return 900;
    },
    getGiftCardProductConfig: getGiftCardProductConfigWithProductId,
    getGiftCardAmountLimits: getGiftCardAmountLimits,
    getStorefrontAccessToken: () => {
      return window.GIVY.config.accessToken;
    },
    getAddToCartMustBeOnScreenDisabled: () => {
      return window.GIVY.config.addToCartMustBeOnScreenDisabled === true;
    },
    customFunctionIsDefined: customFunctionIsDefined,
    getCustomFunction: getCustomFunction
  };
});
// EXTERNAL MODULE: ./src/helpers/shopifyStorefrontApiHelpers.js + 13 modules
var shopifyStorefrontApiHelpers = __webpack_require__(3627);
;// CONCATENATED MODULE: ./src/objects/productShopifyData.js


/* harmony default export */ const objects_productShopifyData = (windowWrapper => {
  const storefrontContextProductData = {};
  const getIntProductIdFromVariantId = async variantId => {
    const stringProductId = await (0,shopifyStorefrontApiHelpers/* getProductIdFromVariantId */.BL)(windowWrapper, variantId);
    return (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(stringProductId);
  };
  const productHasSellingPlanGroups = productId => {
    const productData = getProductDataById(productId);
    return hasSellingPlanGroups(productData);
  };
  const getProductDataById = productId => {
    if (storefrontContextProductData[productId]) {
      return storefrontContextProductData[productId];
    }
    return null;
  };
  const getVariantDataFromProductData = variantId => {
    let variantDataToReturn = null;
    Object.keys(storefrontContextProductData).forEach(productId => {
      const currentStorefrontContextProductData = storefrontContextProductData[productId];
      currentStorefrontContextProductData.variants.edges.forEach(variantWithNode => {
        const variant = variantWithNode.node;
        const currentVariantId = (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(variant.id);
        if (variantId === currentVariantId) {
          let optionName = null;
          if (variant.selectedOptions.length === 1) {
            optionName = variant.selectedOptions[0].name;
          }
          variantDataToReturn = {
            productId: (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(currentStorefrontContextProductData.id),
            productImage: variant.image ? variant.image.url : null,
            productTitle: currentStorefrontContextProductData.title,
            variantId: currentVariantId,
            optionName: optionName,
            variantTitle: variant.title,
            variantPrice: variant.price.amount,
            productRequiresShipping: variant.requiresShipping,
            requiresSellingPlan: currentStorefrontContextProductData.requiresSellingPlan,
            available: variant.availableForSale,
            noInventory: variant.currentlyNotInStock,
            handle: currentStorefrontContextProductData.handle,
            hasSellingPlanGroups: hasSellingPlanGroups(currentStorefrontContextProductData),
            sellingPlanAllocations: formatSellingPlanAllocation(variant)
          };
        }
      });
    });
    return variantDataToReturn;
  };
  const formatSellingPlanAllocation = variant => {
    return variant.sellingPlanAllocations.edges.map(edge => ({
      ...edge.node,
      sellingPlan: {
        ...edge.node.sellingPlan,
        id: (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(edge.node.sellingPlan.id)
      }
    }));
  };
  const hasSellingPlanGroups = productData => {
    let hasSellingPlanGroups = false;
    productData.variants.edges.forEach(variant => {
      if (variant.node.sellingPlanAllocations.edges.length > 0) {
        hasSellingPlanGroups = true;
      }
    });
    return hasSellingPlanGroups;
  };
  const prefetchProductDataById = async productId => {
    if (typeof storefrontContextProductData[productId] === 'undefined') {
      const productDataStorefrontContextResponse = await (0,shopifyStorefrontApiHelpers/* getProductFromShopifyByIdInStorefrontContext */.I)(windowWrapper, productId);
      if (productDataStorefrontContextResponse !== null) {
        storefrontContextProductData[productId] = productDataStorefrontContextResponse;
      }
    }
  };
  return {
    getProductIdFromVariantId: getIntProductIdFromVariantId,
    getProductDataById,
    getVariantDataById: getVariantDataFromProductData,
    prefetchProductDataById,
    productHasSellingPlanGroups
  };
});
;// CONCATENATED MODULE: ./src/objects/sellingPlanShopifyData.js


/* harmony default export */ const objects_sellingPlanShopifyData = (windowWrapper => {
  const sellingPlanData = {};
  const simplifyProductSellingPlanDataFormat = sellingPlanDataResponse => {
    let sellingPlanDataToReturn = [];
    sellingPlanDataResponse.sellingPlanGroups.edges.forEach(sellingPlanGroupWithNode => {
      sellingPlanGroupWithNode.node.sellingPlans.edges.forEach(sellingPlanWithNode => {
        let sellingPlan = sellingPlanWithNode.node;
        sellingPlan = {
          ...sellingPlan,
          ...{
            id: (0,shopifyStorefrontIdHelper/* shopifyStringIdToInt */.mx)(sellingPlan.id),
            appName: sellingPlanGroupWithNode.node.appName,
            groupName: sellingPlanGroupWithNode.node.name
          }
        };
        sellingPlanDataToReturn.push(sellingPlan);
      });
    });
    return sellingPlanDataToReturn;
  };
  const getAllSellingPlanDataForProduct = productId => {
    if (sellingPlanData[productId]) {
      return sellingPlanData[productId];
    }
    return null;
  };
  const prefetchSellingPlanDataById = async productId => {
    if (typeof sellingPlanData[productId] === 'undefined') {
      const sellingPlanDataResponse = await (0,shopifyStorefrontApiHelpers/* getSellingPlanDataForProductInShopContext */.zi)(windowWrapper, productId);
      if (sellingPlanDataResponse !== null) {
        sellingPlanData[productId] = simplifyProductSellingPlanDataFormat(sellingPlanDataResponse);
      }
    }
  };
  return {
    getAllSellingPlanDataForProduct,
    prefetchSellingPlanDataById
  };
});
;// CONCATENATED MODULE: ./src/objects/jsPrototypeOverrides.js

/* harmony default export */ const objects_jsPrototypeOverrides = (() => {
  let selectSetup = false;
  let inputSetup = false;
  let radioSetup = false;
  const variantIdValueChangeEventName = 'givyInputChanged_id';
  const sellingPlanIdValueChangeEventName = 'givyInputChanged_selling_plan';
  const dispatchCustomEvent = (targetElement, newValue) => {
    try {
      if (targetElement.form) {
        if (targetElement.name === 'id' || targetElement.parentElement && targetElement.parentElement.name === 'id') {
          const myEvent = new CustomEvent(variantIdValueChangeEventName, {
            detail: {
              value: newValue
            },
            bubbles: false
          });
          targetElement.form.dispatchEvent(myEvent);
        } else if (targetElement.name === 'selling_plan' || targetElement.parentElement && targetElement.parentElement.name === 'selling_plan') {
          const myEvent = new CustomEvent(sellingPlanIdValueChangeEventName, {
            detail: {
              value: newValue
            },
            bubbles: false
          });
          targetElement.form.dispatchEvent(myEvent);
        }
      }
    } catch (error) {
      (0,debugHelper/* addDebugLog */.v)('Prototype override function error: ' + error.message, targetElement);
    }
  };
  const safeInitSelectElement = () => {
    if (selectSetup === false) {
      const originalSelectElementValueDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      if (originalSelectElementValueDescriptor && originalSelectElementValueDescriptor.set) {
        Object.defineProperty(HTMLSelectElement.prototype, 'value', {
          set: function (newValue) {
            originalSelectElementValueDescriptor.set.call(this, newValue);
            dispatchCustomEvent(this, newValue);
          }
        });
      }
      const originalOptionElementSelectedDescriptor = Object.getOwnPropertyDescriptor(HTMLOptionElement.prototype, 'selected');
      if (originalOptionElementSelectedDescriptor && originalOptionElementSelectedDescriptor.set) {
        Object.defineProperty(HTMLOptionElement.prototype, 'selected', {
          set: function (newValue) {
            const wasSelected = this.selected;
            originalOptionElementSelectedDescriptor.set.call(this, newValue);
            if (wasSelected === false && newValue === true) {
              dispatchCustomEvent(this, this.value);
            }
          }
        });
      }
      selectSetup = true;
    }
  };
  const safeInitInputElement = () => {
    if (inputSetup === false) {
      const originalInputElementValueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (originalInputElementValueDescriptor && originalInputElementValueDescriptor.set) {
        Object.defineProperty(HTMLInputElement.prototype, 'value', {
          set: function (newValue) {
            originalInputElementValueDescriptor.set.call(this, newValue);
            dispatchCustomEvent(this, newValue);
          }
        });
      }
      inputSetup = true;
    }
  };
  const safeInitRadioInputElement = () => {
    if (radioSetup === false) {
      const originalRadioInputElementCheckedDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked');
      if (originalRadioInputElementCheckedDescriptor && originalRadioInputElementCheckedDescriptor.set) {
        Object.defineProperty(HTMLInputElement.prototype, 'checked', {
          set: function (newValue) {
            const wasChecked = this.checked;
            originalRadioInputElementCheckedDescriptor.set.call(this, newValue);
            if (wasChecked === false && newValue === true) {
              dispatchCustomEvent(this, newValue);
            }
          }
        });
      }
      radioSetup = true;
    }
  };
  return {
    safeInitSelectElement,
    safeInitInputElement,
    safeInitRadioInputElement,
    variantIdValueChangeEventName,
    sellingPlanIdValueChangeEventName
  };
});
;// CONCATENATED MODULE: ./src/objects/page.js







/* harmony default export */ const page = (windowWrapper => {
  let productShopifyData = null;
  let sellingPlanShopifyData = null;
  let settings = null;
  let knownPotentialForms = [];
  const encapsulatedGifting = {};
  const encapsulatedLineItemGifting = {};
  let observer = null;
  let jsPrototypeOverrides = null;
  let initiatedForms = [];
  const appBlockDetected = callback => {
    if (window.GIVY) {
      if (window.GIVY.config) {
        callback();
      } else {
        (0,debugHelper/* addDebugLog */.v)('Givy not configured in app admin');
      }
    } else {
      (0,debugHelper/* addDebugLog */.v)('Givy app block not detected');
    }
  };
  const onPageReady = callback => {
    if (document.readyState === "interactive" || document.readyState === "complete") {
      callback();
    } else {
      document.addEventListener('DOMContentLoaded', callback);
    }
  };
  const onTranslationsReady = callback => {
    initI18n(windowWrapper, settings.getTranslations()).then(callback);
  };
  const displayEncapsulatedGifting = async (variantId, options = {}) => {
    const key = buildKey(variantId, options);
    if (!encapsulatedGifting[key]) {
      const createEncapsulatedGifting = await Promise.all(/* import() */[__webpack_require__.e(316), __webpack_require__.e(746), __webpack_require__.e(766), __webpack_require__.e(91)]).then(__webpack_require__.bind(__webpack_require__, 8091));
      encapsulatedGifting[key] = await createEncapsulatedGifting.default(windowWrapper, settings, productShopifyData, sellingPlanShopifyData, variantId, options);
    } else {
      encapsulatedGifting[key].open();
    }
  };
  const displayEncapsulatedLineItemGifting = async (lineItemKey, options = {}) => {
    const key = buildKey(lineItemKey, options);
    if (!encapsulatedLineItemGifting[key]) {
      const createEncapsulatedLineItemGifting = await Promise.all(/* import() */[__webpack_require__.e(316), __webpack_require__.e(746), __webpack_require__.e(766), __webpack_require__.e(378)]).then(__webpack_require__.bind(__webpack_require__, 7378));
      encapsulatedLineItemGifting[key] = await createEncapsulatedLineItemGifting.default(windowWrapper, settings, productShopifyData, sellingPlanShopifyData, lineItemKey, options);
    } else {
      encapsulatedLineItemGifting[key].open();
    }
  };

  // Used only as an object property name, so keep the whole thing: a
  // truncated hash collided for every variant once options were non-empty.
  const buildKey = (id, options) => {
    const sorted = Object.keys(options).sort().reduce((o, k) => {
      o[k] = options[k];
      return o;
    }, {});
    return `${id}:${JSON.stringify(sorted)}`;
  };
  const getPotentialForms = () => {
    const potentialForms = [];
    for (const potentialForm of document.forms) {
      if ((0,domHelpers/* isShopifyProductForm */.Bw)(potentialForm)) {
        potentialForms.push(potentialForm);
      }
    }
    ;
    return potentialForms;
  };
  const getNewPotentialForms = () => {
    const foundPotentialForms = getPotentialForms();
    const newPotentialForms = [];
    foundPotentialForms.forEach(foundPotentialForm => {
      if (knownPotentialForms.indexOf(foundPotentialForm) < 0) {
        newPotentialForms.push(foundPotentialForm);
      }
    });
    knownPotentialForms = foundPotentialForms;
    return newPotentialForms;
  };
  const debounceMutationObserver = func => {
    observer.disconnect();
    setTimeout(() => {
      startObserver();
      func();
    }, 500);
  };
  const initNewFormObserver = callback => {
    observer = new MutationObserver(() => debounceMutationObserver(callback));
    startObserver();
  };
  const startObserver = () => {
    observer.observe(document.body, {
      subtree: true,
      childList: true
    });
  };
  const initPage = () => {
    productShopifyData = objects_productShopifyData(windowWrapper);
    sellingPlanShopifyData = objects_sellingPlanShopifyData(windowWrapper);
    jsPrototypeOverrides = objects_jsPrototypeOverrides();
    settings = objects_settings(window.GIVY, productShopifyData);
    window.GIVY.displayModal = displayEncapsulatedGifting;
    window.GIVY.displayLineItemGiftingModal = displayEncapsulatedLineItemGifting;
  };
  return {
    appBlockDetected,
    onPageReady,
    onTranslationsReady,
    initPage,
    getSettings: () => settings,
    getProductShopifyData: () => productShopifyData,
    getSellingPlanShopifyData: () => sellingPlanShopifyData,
    getJsPrototypeOverrides: () => jsPrototypeOverrides,
    getNewPotentialForms,
    initNewFormObserver,
    getInitiatedForms: () => initiatedForms,
    addToInitiatedForms: newForm => initiatedForms.push(newForm)
  };
});
// EXTERNAL MODULE: ../../node_modules/react/index.js
var react = __webpack_require__(2784);
;// CONCATENATED MODULE: ./src/helpers/addToCartButtonHelpers.js
const getPrioritizedAddToCartButtons = formElement => {
  const returnElements = [];
  const PRIORITIZED_ADD_TO_CART_SELECTORS = ['[type=submit]:not(.givy_send_as_gift_button)', '[name=add]:not(.givy_send_as_gift_button)', 'button[data-product-add]:not(.givy_send_as_gift_button)', 'button.product-form__cart-submit:not(.givy_send_as_gift_button)', '[class*="addToCart"]:not(.givy_send_as_gift_button)', '[class*="addtocart"]:not(.givy_send_as_gift_button)'];
  PRIORITIZED_ADD_TO_CART_SELECTORS.forEach(selector => {
    const nodes = formElement.querySelectorAll(selector);
    Array.from(nodes).forEach(node => {
      if (!returnElements.includes(node)) {
        returnElements.push(node);
      }
    });
  });
  return returnElements;
};
// EXTERNAL MODULE: ./src/objects/eventEmitter.js
var objects_eventEmitter = __webpack_require__(393);
;// CONCATENATED MODULE: ./src/objects/productIdInput.js


/* harmony default export */ const objects_productIdInput = ((formElement, productShopifyData) => {
  let productId = null;
  const init = () => {
    // init does noting
  };
  const trySetProductIdAndPrefetchProductDataWithoutVariantId = async () => {
    productId = await setProductId();
    if (productId !== null) {
      await prefetchProductData();
    }
  };
  const setProductIdAndPrefetchProductDataUsingVariantId = async variantId => {
    productId = await setProductIdUsingVariantId(variantId);
    if (productId !== null) {
      await prefetchProductData();
    }
  };
  const prefetchProductData = async () => {
    await productShopifyData.prefetchProductDataById(productId);
  };
  const setProductId = async () => {
    if (formElement === null) {
      return null;
    }
    if (formElement.querySelector('[name="product-id"]') !== null && typeof formElement.querySelector('[name="product-id"]').parentElement !== 'undefined') {
      return (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(formElement.querySelector('[name="product-id"]').value);
    }

    // Broadcast
    const shopifySection = (0,domHelpers/* getShopifySection */.QF)(formElement);
    if (shopifySection !== null && shopifySection.querySelector('[name="product-id"]') !== null) {
      return (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(shopifySection.querySelector('[name="product-id"]').value);
    }
    return null;
  };
  const setProductIdUsingVariantId = async variantId => {
    const potentialProductId = await productShopifyData.getProductIdFromVariantId(variantId);
    if (potentialProductId) {
      return potentialProductId;
    }
    return null;
  };
  init();
  return {
    getProductId: () => productId,
    productIdIsSet: () => productId !== null,
    trySetProductIdAndPrefetchProductDataWithoutVariantId,
    setProductIdAndPrefetchProductDataUsingVariantId
  };
});
;// CONCATENATED MODULE: ./src/objects/shopify-form-input-implementations/input.js


/* harmony default export */ const input = ((formElement, config, jsPrototypeOverrides, excludeQueryStrings) => {
  let formInputElement = null;
  let formInputValue = null;
  let elementObserver = null;
  let attributeObserver = null;
  let timeout = null;
  const shouldUse = () => {
    const willUse = formElement !== null && getInputElementFromFormElement() !== null;
    if (willUse) {
      (0,debugHelper/* addDebugLog */.v)(`form-input-${config.attributeName}-input-implementation`, formElement);
    }
    return willUse;
  };
  const getInputElementFromFormElement = () => {
    if (formElement !== null && formElement.elements) {
      if (formElement.elements[config.attributeName] instanceof RadioNodeList && typeof formElement.elements[config.attributeName].item(0).parentElement !== 'undefined' && formElement.elements[config.attributeName].item(0).type.toUpperCase() !== 'RADIO' // multiple inputs (type hidden) with the same name ends up being RadioNodeList
      ) {
        let returnElements = [];
        let excludeElements = [];
        excludeQueryStrings.forEach(excludeQueryString => {
          Array.from(document.querySelectorAll(excludeQueryString)).forEach(el => excludeElements.push(el));
        });
        Array.from(formElement.elements[config.attributeName]).forEach(element => {
          if (!excludeElements.includes(element)) {
            returnElements.push(element);
          }
        });
        if (returnElements.length === 1) {
          return returnElements[0];
        }
      } else if (typeof formElement.elements[config.attributeName] !== 'undefined' && typeof formElement.elements[config.attributeName].parentElement !== 'undefined' && formElement.elements[config.attributeName].nodeName === 'INPUT') {
        return formElement.elements[config.attributeName];
      }
    }
    return null;
  };
  const temporarilyDisableInput = () => {
    formInputElement.disabled = true;
    setTimeout(() => {
      formInputElement.disabled = false;
    }, 500);
  };
  const getFormInputValue = () => {
    if (formInputElement !== null) {
      return (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(formInputElement.value);
    }
    return '';
  };
  const debouncedValueChange = value => {
    const newFormInputValue = getFormInputValue();
    if (formInputValue !== newFormInputValue) {
      formInputValue = newFormInputValue;
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        config.changeCallbackFunction(newFormInputValue);
      }, 100);
    }
  };
  const handleAttributeObserverMutation = () => {
    if (formInputElement.closest('body') === null) {
      formInputElement = getInputElementFromFormElement();
      initElementSpecificEventHandler();
    }
    debouncedValueChange();
  };
  const initElementSpecificEventHandler = () => {
    formInputElement.addEventListener('change', evt => debouncedValueChange());
    attributeObserver = new MutationObserver(handleAttributeObserverMutation);
    attributeObserver.observe(formInputElement, {
      attributes: true,
      attributeFilter: ['value']
    });
  };
  const initEventDispatching = () => {
    formElement.addEventListener(config.valueChangeEventName, function (event) {
      debouncedValueChange();
    });
    jsPrototypeOverrides.safeInitInputElement();
    initElementSpecificEventHandler();
  };
  const handleElementObserverMutation = () => {
    if (formInputElement === null) {
      formInputElement = getInputElementFromFormElement();
      if (formInputElement !== null) {
        initElementSpecificEventHandler();
      }
      debouncedValueChange(); // maybe the new element has a new value
    } else {
      if (formInputElement.closest('body') === null) {
        formInputElement = getInputElementFromFormElement();
        if (formInputElement !== null) {
          initElementSpecificEventHandler();
        }
        debouncedValueChange(); // maybe the new element has a new value
      }
    }
  };
  const init = () => {
    formInputElement = getInputElementFromFormElement();
    formInputValue = getFormInputValue();
    elementObserver = new MutationObserver(handleElementObserverMutation);
    elementObserver.observe(formElement, {
      subtree: true,
      childList: true
    });
  };
  return {
    shouldUse,
    getFormInputValue,
    initEventDispatching,
    init,
    temporarilyDisableInput
  };
});
;// CONCATENATED MODULE: ./src/objects/shopify-form-input-implementations/select.js


/* harmony default export */ const shopify_form_input_implementations_select = ((formElement, config, jsPrototypeOverrides) => {
  let formInputElement = null;
  let formInputValue = null;
  let attributeObserver = null;
  let elementObserver = null;
  let timeout = null;
  const shouldUse = () => {
    const willUse = formElement !== null && typeof formElement[config.attributeName] !== 'undefined' && typeof formElement[config.attributeName].parentElement !== 'undefined' && formElement[config.attributeName].nodeName === 'SELECT';
    if (willUse) {
      (0,debugHelper/* addDebugLog */.v)(`form-input-${config.attributeName}-select-implementation`, formElement);
    }
    return willUse;
  };
  const getInputElementFromFormElement = () => {
    if (formElement !== null && formElement.elements) {
      return formElement.elements[config.attributeName];
    }
    return null;
  };
  const getFormInputValue = () => {
    if (formInputElement !== null) {
      return (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(formInputElement.value);
    }
    return '';
  };
  const temporarilyDisableInput = () => {
    formInputElement.disabled = true;
    setTimeout(() => {
      formInputElement.disabled = false;
    }, 500);
  };
  const debouncedValueChange = () => {
    const newFormInputValue = getFormInputValue();
    if (formInputValue !== newFormInputValue) {
      formInputValue = newFormInputValue;
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        config.changeCallbackFunction(newFormInputValue);
      }, 100);
    }
  };
  const initElementSpecificEventHandler = () => {
    // select needs observer to detect selected added with setAttribute
    attributeObserver = new MutationObserver(debouncedValueChange);
    attributeObserver.observe(formInputElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ['selected']
    });
    formInputElement.addEventListener('change', evt => debouncedValueChange());
  };
  const initEventDispatching = () => {
    formElement.addEventListener(config.valueChangeEventName, function (event) {
      debouncedValueChange();
    });
    jsPrototypeOverrides.safeInitSelectElement();
    initElementSpecificEventHandler();
  };
  const handleObserverMutation = () => {
    if (formElement.closest('body') === null) {
      formInputElement = getInputElementFromFormElement();
      initElementSpecificEventHandler();
      debouncedValueChange(); // maybe the new element has a new value
    }
  };
  const init = () => {
    formInputElement = getInputElementFromFormElement();
    formInputValue = getFormInputValue();
    elementObserver = new MutationObserver(handleObserverMutation);
    elementObserver.observe(formElement, {
      subtree: true,
      childList: true
    });
  };
  return {
    shouldUse,
    getFormInputValue,
    initEventDispatching,
    init,
    temporarilyDisableInput
  };
});
;// CONCATENATED MODULE: ./src/objects/shopify-form-input-implementations/radio.js


/* harmony default export */ const shopify_form_input_implementations_radio = ((formElement, config, jsPrototypeOverrides) => {
  let formRadioNodeList = null;
  let formRadioElementArray = null;
  let formInputValue = null;
  let attributeObserver = null;
  let elementObserver = null;
  let timeout = null;
  const shouldUse = () => {
    const willUse = formElement !== null && typeof formElement[config.attributeName] !== 'undefined' && formElement[config.attributeName] instanceof RadioNodeList;
    if (willUse) {
      (0,debugHelper/* addDebugLog */.v)(`form-input-${config.attributeName}-radio-implementation`, formElement);
    }
    return willUse;
  };
  const getRadioNodeListAsArray = () => {
    const radios = [];
    for (const radio of formRadioNodeList) {
      radios.push(radio);
    }
    return radios;
  };
  const getRadioNodeListFromFormElement = () => {
    if (formElement !== null && formElement.elements) {
      return formElement.elements[config.attributeName];
    }
    return null;
  };
  const temporarilyDisableInput = () => {
    formRadioNodeList = getRadioNodeListFromFormElement();
    formRadioElementArray = getRadioNodeListAsArray();
    formRadioElementArray.forEach(formRadioElement => {
      formRadioElement.disabled = true;
    });
    setTimeout(() => {
      formRadioElementArray.forEach(formRadioElement => {
        formRadioElement.disabled = false;
      });
    }, 500);
  };
  const getFormInputValue = () => {
    if (formRadioNodeList !== null) {
      return (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(formRadioNodeList.value);
    }
    return '';
  };
  const debouncedValueChange = value => {
    const newFormInputValue = getFormInputValue();
    if (formInputValue !== newFormInputValue) {
      formInputValue = newFormInputValue;
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        config.changeCallbackFunction(newFormInputValue);
      }, 100);
    }
  };
  const initElementSpecificEventHandler = () => {
    // radio needs observer to detect checked added with setAttribute
    attributeObserver = new MutationObserver(debouncedValueChange);
    attributeObserver.observe(formElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ['checked']
    });
    formRadioElementArray.forEach(radioNodeElement => {
      radioNodeElement.addEventListener('change', evt => debouncedValueChange());
    });
  };
  const initEventDispatching = () => {
    formElement.addEventListener(config.valueChangeEventName, function (event) {
      debouncedValueChange();
    });
    jsPrototypeOverrides.safeInitRadioInputElement();
    initElementSpecificEventHandler();
  };
  const handleObserverMutation = () => {
    let elementHasBeenRemoved = false;
    formRadioElementArray.forEach(radioElement => {
      if (radioElement.closest('body') === null) {
        elementHasBeenRemoved = true;
      }
    });
    if (elementHasBeenRemoved) {
      formRadioNodeList = getRadioNodeListFromFormElement();
      formRadioElementArray = getRadioNodeListAsArray();
      initElementSpecificEventHandler();
      debouncedValueChange(); // maybe the new element has a new value
    }
  };
  const init = () => {
    formRadioNodeList = getRadioNodeListFromFormElement();
    formRadioElementArray = getRadioNodeListAsArray();
    formInputValue = getFormInputValue();
    elementObserver = new MutationObserver(handleObserverMutation);
    elementObserver.observe(formElement, {
      subtree: true,
      childList: true
    });
  };
  return {
    shouldUse,
    getFormInputValue,
    initEventDispatching,
    init,
    temporarilyDisableInput
  };
});
;// CONCATENATED MODULE: ./src/objects/shopifyFormInput.js



/* harmony default export */ const objects_shopifyFormInput = ((formElement, config, jsPrototypeOverrides) => {
  let implementationBeingUsed = null;
  const possibleImplementations = [{
    createVariation: input,
    excludeQueryStrings: ['.rtxn-block input[name=id]',
    // stay ai app fix
    '.my_test_class' // for my own testing
    ]
  }, {
    createVariation: shopify_form_input_implementations_select,
    excludeQueryStrings: []
  }, {
    createVariation: shopify_form_input_implementations_radio,
    excludeQueryStrings: []
  }];
  const isValid = () => {
    return implementationBeingUsed !== null;
  };
  const initEventDispatching = passedEventEmitter => {
    implementationBeingUsed.initEventDispatching(passedEventEmitter);
  };
  const getFormInputValue = () => {
    return implementationBeingUsed.getFormInputValue();
  };
  const temporarilyDisableInput = () => {
    return implementationBeingUsed.temporarilyDisableInput();
  };
  const init = () => {
    Object.keys(possibleImplementations).forEach(key => {
      if (implementationBeingUsed === null) {
        const variation = possibleImplementations[key].createVariation(formElement, config, jsPrototypeOverrides, possibleImplementations[key].excludeQueryStrings);
        if (!isValid() && variation.shouldUse()) {
          implementationBeingUsed = variation;
          implementationBeingUsed.init();
        }
      }
    });
  };
  init();
  return {
    isValid,
    initEventDispatching,
    getFormInputValue,
    temporarilyDisableInput
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-implementations/standardFormInput.js

/* harmony default export */ const standardFormInput = ((settings, formElement, jsPrototypeOverrides, addToCartButton) => {
  let shopifyFormInput = null;
  let eventEmitter = null;
  const shouldUse = () => {
    return shopifyFormInput.isValid();
  };
  const changeCallbackFunction = newVariantId => {
    if (addToCartButton.isVisibleOnScreen()) {
      eventEmitter.emit('SELECTED_VARIANT_CHANGE', newVariantId);
    }
  };
  const init = () => {
    const config = {
      attributeName: 'id',
      valueChangeEventName: jsPrototypeOverrides.variantIdValueChangeEventName,
      changeCallbackFunction
    };
    shopifyFormInput = objects_shopifyFormInput(formElement, config, jsPrototypeOverrides);
  };
  const getSelectedVariantId = () => {
    return shopifyFormInput.getFormInputValue();
    ;
  };
  const initEventDispatchIfRequired = passedEventEmitter => {
    eventEmitter = passedEventEmitter;
    shopifyFormInput.initEventDispatching();
  };
  init();
  return {
    shouldUse,
    isValid: () => shopifyFormInput.isValid(),
    getSelectedVariantId,
    initEventDispatchIfRequired
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-implementations/pageFlyStatic.js


/* harmony default export */ const pageFlyStatic = ((settings, formElement, jsPrototypeOverrides, addToCartButton) => {
  const shouldUse = () => {
    if (typeof formElement.parentElement !== 'undefined' && formElement.parentElement.getAttribute('data-default-variant') !== null) {
      const pageFlyFormVariantId = (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(formElement.parentElement.getAttribute('data-default-variant'));
      if (settings.isCustomVariant(pageFlyFormVariantId)) {
        (0,debugHelper/* addDebugLog */.v)('This type of form is not compatible with custom amount gift card', formElement);
      } else {
        (0,debugHelper/* addDebugLog */.v)('variant-selector-page-fly-static', formElement);
        return true;
      }
    }
    return false;
  };
  const init = () => {
    // nothing to init
  };
  const getSelectedVariantId = () => {
    return (0,shopifyStorefrontIdHelper/* ensureIntegerOrEmptyString */.k_)(formElement.parentElement.getAttribute('data-default-variant'));
  };
  const initEventDispatchIfRequired = passedEventEmitter => {
    // variant will never change because static
  };
  init();
  return {
    shouldUse,
    isValid: shouldUse,
    getSelectedVariantId,
    initEventDispatchIfRequired
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-implementations/custom.js

/* harmony default export */ const custom = ((settings, formElement) => {
  const shouldUse = () => {
    if (settings.customFunctionIsDefined('variantSelectorShouldUse')) {
      const variantSelectorShouldUse = settings.getCustomFunction('variantSelectorShouldUse');
      if (variantSelectorShouldUse(formElement)) {
        (0,debugHelper/* addDebugLog */.v)('variant-selector-custom', formElement);
        return true;
      }
    }
    return false;
  };
  const init = () => {
    // nothing to init
  };
  const getSelectedVariantId = () => {
    if (settings.customFunctionIsDefined('variantSelectorGetSelectedVariantId')) {
      const variantSelectorGetSelectedVariantId = settings.getCustomFunction('variantSelectorGetSelectedVariantId');
      return variantSelectorGetSelectedVariantId(formElement);
    }
    return null;
  };
  const initEventDispatchIfRequired = passedEventEmitter => {
    if (settings.customFunctionIsDefined('variantSelectorInitEventDispatchIfRequired')) {
      const variantSelectorInitEventDispatchIfRequired = settings.getCustomFunction('variantSelectorInitEventDispatchIfRequired');
      variantSelectorInitEventDispatchIfRequired(formElement, passedEventEmitter);
    }
  };
  init();
  return {
    shouldUse,
    isValid: shouldUse,
    getSelectedVariantId,
    initEventDispatchIfRequired
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationOne.js

/* harmony default export */ const variant_selector_manager_implementations_themeVariationOne = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    return typeof formElement.elements[customVariant.optionName] !== 'undefined' && formElement.elements[customVariant.optionName][0].labels && typeof formElement.elements[customVariant.optionName][0].labels === 'object' && formElement.elements[customVariant.optionName][0].labels.length === 1;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-1', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    formElement.elements[customVariant.optionName][0].labels[0].click();
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationTwo.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationTwo = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const inputWithCustomName = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `input[name="options[${customVariant.optionName}]"]`);
    return inputWithCustomName && inputWithCustomName.labels && typeof inputWithCustomName.labels === 'object' && inputWithCustomName.labels.length === 1;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-2', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const inputWithCustomName = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `input[name="options[${customVariant.optionName}]"]`);
    inputWithCustomName.labels[0].click();
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationThree.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationThree = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const inputName = (0,domHelpers/* getNameFromCustomValue */.o2)(formElement.elements, customVariant.variantTitle);
    if (inputName !== null && typeof formElement[inputName] !== 'undefined') {
      const firstInput = getGetFirstInput(inputName);
      return firstInput && firstInput.labels && typeof firstInput.labels === 'object' && firstInput.labels.length === 1;
    }
    return false;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-3', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const inputName = (0,domHelpers/* getNameFromCustomValue */.o2)(formElement.elements, customVariant.variantTitle);
    const firstInput = getGetFirstInput(inputName);
    firstInput.labels[0].click();
  };
  const getGetFirstInput = inputName => {
    let returnElement = null;
    Array.from(formElement[inputName]).forEach(item => {
      if (returnElement === null && item.nodeName === 'INPUT') {
        returnElement = item;
      }
    });
    return returnElement;
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationFour.js

/* harmony default export */ const variant_selector_manager_implementations_themeVariationFour = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    if (typeof formElement[`options[${customVariant.optionName}]`] !== 'undefined') {
      const selectInput = formElement[`options[${customVariant.optionName}]`];
      return selectInput.nodeName === 'SELECT';
    }
    return false;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-4', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    if (typeof formElement[`options[${customVariant.optionName}]`] !== 'undefined') {
      const selectInput = formElement[`options[${customVariant.optionName}]`];
      if (selectInput.nodeName === 'SELECT') {
        selectInput.value = selectInput.options[0].value;
        selectInput.dispatchEvent(new Event("change", {
          bubbles: true
        }));
      }
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationFive.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationFive = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const elementsWithFormIdAtStartOfId = (0,domHelpers/* getXthParentElement */.E1)(formElement, 5).querySelectorAll(`input[id^="${formElement.getAttribute('id')}"]`);
    if (elementsWithFormIdAtStartOfId.length > 0) {
      const inputName = (0,domHelpers/* getNameFromCustomValue */.o2)(elementsWithFormIdAtStartOfId, customVariant.variantTitle);
      if (inputName !== null) {
        const input = document.querySelector(`input[name="${inputName}"]`);
        return input.labels && typeof input.labels === 'object' && input.labels.length === 1;
      }
      return inputName !== null;
    }
    return false;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-5', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const elementsWithFormIdAtStartOfId = (0,domHelpers/* getXthParentElement */.E1)(formElement, 5).querySelectorAll(`input[id^="${formElement.getAttribute('id')}"]`);
    if (elementsWithFormIdAtStartOfId.length > 0) {
      const inputName = (0,domHelpers/* getNameFromCustomValue */.o2)(elementsWithFormIdAtStartOfId, customVariant.variantTitle);
      if (inputName !== null) {
        const input = document.querySelector(`input[name="${inputName}"]`);
        input.labels[0].click();
      }
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationSix.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationSix = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const inputWithValueAttributeCustom = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `input[value="${customVariant.variantTitle}"]`);
    if (inputWithValueAttributeCustom !== null) {
      const inputName = inputWithValueAttributeCustom.name;
      const input = document.querySelector(`input[name="${inputName}"]`);
      return input.labels && typeof input.labels === 'object' && input.labels.length === 1;
    }
    return false;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-6', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const inputWithValueAttributeCustom = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `input[value="${customVariant.variantTitle}"]`);
    if (inputWithValueAttributeCustom) {
      const inputName = inputWithValueAttributeCustom.name;
      const input = document.querySelector(`input[name="${inputName}"]`);
      input.labels[0].click();
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationSeven.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationSeven = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const selectWithValueAttributeCustom = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `select[name="options[${customVariant.optionName}]"]`);
    return selectWithValueAttributeCustom !== null;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-7', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const selectWithValueAttributeCustom = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `select[name="options[${customVariant.optionName}]"]`);
    if (selectWithValueAttributeCustom) {
      selectWithValueAttributeCustom.value = selectWithValueAttributeCustom.options[0].value;
      selectWithValueAttributeCustom.dispatchEvent(new Event("change", {
        bubbles: true
      }));
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationEight.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationEight = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const customAmountLink = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `.option-selectors ul li a[data-value="${customVariant.variantTitle}"]`);
    return customAmountLink !== null;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-8', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const customAmountLink = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `.option-selectors ul li a[data-value="${customVariant.variantTitle}"]`);
    if (customAmountLink) {
      customAmountLink.parentElement.parentElement.querySelector('li a').click();
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationEleven.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationEleven = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const visualVariantSelectorCustomOption = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `product-variants select option[value="${customVariant.variantTitle}"]`);
    return visualVariantSelectorCustomOption !== null;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-11', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const visualVariantSelectorCustomOption = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `product-variants select option[value="${customVariant.variantTitle}"]`);
    if (visualVariantSelectorCustomOption !== null) {
      const selectInput = visualVariantSelectorCustomOption.parentElement;
      selectInput.value = selectInput.options[0].value;
      selectInput.dispatchEvent(new Event("change", {
        bubbles: true
      }));
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variant-selector-manager-implementations/themeVariationTwelve.js


/* harmony default export */ const variant_selector_manager_implementations_themeVariationTwelve = ((settings, productId, productShopifyData, formElement) => {
  const shouldUse = () => {
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const variantButton = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `.OptionSelector .Popover__ValueList button[data-value="${customVariant.variantTitle}"]`);
    return variantButton !== null;
  };
  const selectFirstVariant = () => {
    (0,debugHelper/* addDebugLog */.v)('variant-management-implementation-12', formElement);
    const customVariant = productShopifyData.getVariantDataById(settings.getCustomVariantId(productId));
    const variantButton = (0,domHelpers/* findClosestInShopifySection */.Of)(formElement, `.OptionSelector .Popover__ValueList button:first-child`);
    if (variantButton !== null) {
      variantButton.click();
    }
  };
  return {
    shouldUse,
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variantSelectorManager.js













/* harmony default export */ const objects_variantSelectorManager = ((settings, productId, productShopifyData, formElement) => {
  const selectFirstVariant = async (delayClick = false) => {
    const selectFirstVariantFunction = await getSelectFirstVariantFunction();
    if (selectFirstVariantFunction !== null) {
      if (delayClick) {
        // slight delay so themes have time to setup event listeners
        setTimeout(selectFirstVariantFunction, 500);
      } else {
        selectFirstVariantFunction();
      }
    }
  };
  const getSelectFirstVariantFunction = async () => {
    if (settings.customFunctionIsDefined('variantSelectorManagerShouldUse') && settings.customFunctionIsDefined('variantSelectorManagerSelectFirstVariant')) {
      const variantSelectorManagerShouldUse = settings.getCustomFunction('variantSelectorManagerShouldUse');
      if (await variantSelectorManagerShouldUse(formElement)) {
        (0,debugHelper/* addDebugLog */.v)('Using custom variant management', formElement);
        const variantSelectorManagerSelectFirstVariant = settings.getCustomFunction('variantSelectorManagerSelectFirstVariant');
        return () => variantSelectorManagerSelectFirstVariant(formElement);
      }
    }

    // motion, Aesthetic, Impulse, Crave, Taste, Origin, Craft, Sense, Expanse
    const themeVariationOne = variant_selector_manager_implementations_themeVariationOne(settings, productId, productShopifyData, formElement);
    if (themeVariationOne.shouldUse()) {
      return themeVariationOne.selectFirstVariant;
    }

    // prestige, Kidu, Impact
    const themeVariationTwo = variant_selector_manager_implementations_themeVariationTwo(settings, productId, productShopifyData, formElement);
    if (themeVariationTwo.shouldUse()) {
      return themeVariationTwo.selectFirstVariant;
    }

    // Baseline
    const themeVariationThree = variant_selector_manager_implementations_themeVariationThree(settings, productId, productShopifyData, formElement);
    if (themeVariationThree.shouldUse()) {
      return themeVariationThree.selectFirstVariant;
    }

    // Relax, Colorblock, Publisher, Bullet
    const themeVariationFour = variant_selector_manager_implementations_themeVariationFour(settings, productId, productShopifyData, formElement);
    if (themeVariationFour.shouldUse()) {
      return themeVariationFour.selectFirstVariant;
    }

    // Symmetry
    const themeVariationFive = variant_selector_manager_implementations_themeVariationFive(settings, productId, productShopifyData, formElement);
    if (themeVariationFive.shouldUse()) {
      return themeVariationFive.selectFirstVariant;
    }

    // Local, Mr Parker, Combine, Enterprise
    const themeVariationSix = variant_selector_manager_implementations_themeVariationSix(settings, productId, productShopifyData, formElement);
    if (themeVariationSix.shouldUse()) {
      return themeVariationSix.selectFirstVariant;
    }

    // Stiletto
    const themeVariationSeven = variant_selector_manager_implementations_themeVariationSeven(settings, productId, productShopifyData, formElement);
    if (themeVariationSeven.shouldUse()) {
      return themeVariationSeven.selectFirstVariant;
    }

    // Showcase
    const themeVariationEight = variant_selector_manager_implementations_themeVariationEight(settings, productId, productShopifyData, formElement);
    if (themeVariationEight.shouldUse()) {
      return themeVariationEight.selectFirstVariant;
    }

    // Empire - not done
    // const themeVariationNine = createThemeVariationNine(settings, productShopifyData, formElement);
    // if (themeVariationNine.shouldUse()) {
    //     return themeVariationEleven.themeVariationNine;
    // }

    // Kingdom
    const themeVariationEleven = variant_selector_manager_implementations_themeVariationEleven(settings, productId, productShopifyData, formElement);
    if (themeVariationEleven.shouldUse()) {
      return themeVariationEleven.selectFirstVariant;
    }

    // some version of Prestige
    const themeVariationTwelve = variant_selector_manager_implementations_themeVariationTwelve(settings, productId, productShopifyData, formElement);
    if (themeVariationTwelve.shouldUse()) {
      return themeVariationTwelve.selectFirstVariant;
    }

    ////////////////// NEED to GO LAST BECAUSE HAS DELAY ////////////////////////

    // wookie will just use the default
    // Wookie
    // const themeVariationTen = createThemeVariationTen(settings, productShopifyData, formElement);
    // if (await themeVariationTen.shouldUse()) {
    //     return themeVariationTen.selectFirstVariant;
    // }

    (0,debugHelper/* addDebugLog */.v)('Variant management not supported for theme - using fallback', formElement);
    const url = new URL(window.location.href);
    url.search = '';
    return () => {
      window.location.href = url.toString();
    };
  };
  return {
    selectFirstVariant
  };
});
;// CONCATENATED MODULE: ./src/objects/variantSelector.js





/* harmony default export */ const objects_variantSelector = ((settings, formElement, productIdInput, productShopifyData, jsPrototypeOverrides, addToCartButton) => {
  let productId = null;
  let implementationBeingUsed = null;
  let variantSelectorManager = null;
  const possibleImplementations = [custom, standardFormInput, pageFlyStatic];
  const init = () => {
    possibleImplementations.forEach(createVariation => {
      if (implementationBeingUsed === null) {
        const variation = createVariation(settings, formElement, jsPrototypeOverrides, addToCartButton);
        if (variation.shouldUse()) {
          implementationBeingUsed = variation;
        }
      }
    });
    if (implementationBeingUsed === null) {
      (0,debugHelper/* addDebugLog */.v)('No variant selector implementation', formElement);
      return null;
    }
  };
  const initVariantSelectorManagerIfNotBefore = () => {
    if (variantSelectorManager === null) {
      const productId = productIdInput.getProductId();
      variantSelectorManager = objects_variantSelectorManager(settings, productId, productShopifyData, formElement);
    }
  };
  const getSelectedVariantId = () => {
    return implementationBeingUsed.getSelectedVariantId();
  };
  const hasSelectedVariantId = () => {
    return implementationBeingUsed.getSelectedVariantId() !== '';
  };
  const getSelectedVariantData = () => {
    const selectedVariantId = getSelectedVariantId();
    return productShopifyData.getVariantDataById(selectedVariantId);
  };
  const initEventDispatchIfRequired = passedEventEmitter => {
    implementationBeingUsed.initEventDispatchIfRequired(passedEventEmitter);
  };
  const customAmountGiftCardVariantSelected = () => {
    const selectedVariantId = getSelectedVariantId();
    return settings.isCustomVariant(selectedVariantId);
  };
  init();
  return {
    getProductId: () => productId,
    isValid: () => implementationBeingUsed.isValid(),
    hasSelectedVariantId,
    getSelectedVariantId: getSelectedVariantId,
    getSelectedVariantData,
    getVariantSelectorManager: () => variantSelectorManager,
    initEventDispatchIfRequired,
    customAmountGiftCardVariantSelected,
    initVariantSelectorManagerIfNotBefore
  };
});
;// CONCATENATED MODULE: ./src/objects/quantitySelector.js

/* harmony default export */ const objects_quantitySelector = (formElement => {
  let quantityElement = null;
  const getQuantity = () => {
    if (quantityElement !== null) {
      return parseInt(quantityElement.value);
    }
    return 1; // default if we don't have a selector
  };
  const init = () => {
    if (formElement && formElement.elements.quantity) {
      (0,debugHelper/* addDebugLog */.v)('Quantity selector was located', formElement);
      quantityElement = formElement.elements.quantity;
    } else {
      (0,debugHelper/* addDebugLog */.v)('No quantity selector located', formElement);
    }
  };
  init();
  return {
    getQuantity
  };
});
;// CONCATENATED MODULE: ./src/objects/retryUtility.js
/* harmony default export */ const retryUtility = ((tryFunction, testFunction, successCallback, willRetryCallback, noMoreRetriesCallback, tryLimit, millisecondsBetweenTries) => {
  let tries = 0;
  const runIt = () => {
    tryFunction();
    if (testFunction()) {
      successCallback();
    } else {
      if (tries >= tryLimit) {
        noMoreRetriesCallback();
      } else {
        willRetryCallback();
        tries++;
        setTimeout(runIt, millisecondsBetweenTries);
      }
    }
  };
  runIt();
  return {};
});
;// CONCATENATED MODULE: ./src/objects/sellingPlanSelector.js



/* harmony default export */ const sellingPlanSelector = ((formElement, jsPrototypeOverrides, productShopifyData, sellingPlanShopifyData) => {
  let shopifyFormInput = null;
  let eventEmitter = null;
  const changeCallbackFunction = newSellingPlanId => {
    eventEmitter.emit('SELECTED_SELLING_PLAN_CHANGE', newSellingPlanId);
  };
  const tryGetShopifyFormInput = () => {
    const config = {
      attributeName: 'selling_plan',
      valueChangeEventName: jsPrototypeOverrides.sellingPlanIdValueChangeEventName,
      changeCallbackFunction
    };
    shopifyFormInput = objects_shopifyFormInput(formElement, config, jsPrototypeOverrides);
  };
  const successfullyGotShopifyFormInput = () => {
    initEventDispatchIfWasAlreadyActivated();
  };
  const init = () => {
    retryUtility(tryGetShopifyFormInput, () => shopifyFormInput.isValid(), successfullyGotShopifyFormInput, () => (0,debugHelper/* addDebugLog */.v)('Will try again to get selling plan implementation after delay', formElement), () => (0,debugHelper/* addDebugLog */.v)('No selling plan implementation', formElement), 3, 500);
  };
  const attemptGettingShopifyFormInputAgain = () => {
    tryGetShopifyFormInput();
    if (shopifyFormInput.isValid()) {
      successfullyGotShopifyFormInput();
      (0,debugHelper/* addDebugLog */.v)('Successfully got selling plan input on retry', formElement);
      changeCallbackFunction(getSelectedSellingPlanId()); // fire off the event so the widget has it
    } else {
      (0,debugHelper/* addDebugLog */.v)('Failed to get selling plan input on retry', formElement);
    }
  };
  const prefetchSellingPlanDataByIdIfNecessary = async productId => {
    if (productShopifyData.productHasSellingPlanGroups(productId)) {
      await sellingPlanShopifyData.prefetchSellingPlanDataById(productId);
    }
  };
  const temporarilyDisableInput = () => {
    shopifyFormInput.temporarilyDisableInput();
  };
  const getSelectedSellingPlanId = () => {
    if (shopifyFormInput.isValid()) {
      return shopifyFormInput.getFormInputValue();
    }
    return '';
  };
  const hasSelectedSellingPlan = () => {
    return getSelectedSellingPlanId() !== '';
  };
  const initEventDispatchIfExists = passedEventEmitter => {
    eventEmitter = passedEventEmitter;
    if (shopifyFormInput.isValid()) {
      shopifyFormInput.initEventDispatching();
    }
  };
  const initEventDispatchIfWasAlreadyActivated = () => {
    if (shopifyFormInput.isValid() && eventEmitter !== null) {
      shopifyFormInput.initEventDispatching();
    }
  };
  init();
  return {
    isValid: () => shopifyFormInput.isValid(),
    hasSelectedSellingPlan,
    getSelectedSellingPlanId,
    initEventDispatchIfExists,
    temporarilyDisableInput,
    prefetchSellingPlanDataByIdIfNecessary,
    attemptGettingShopifyFormInputAgain
  };
});
;// CONCATENATED MODULE: ./src/objects/safeObserver.js

/* harmony default export */ const safeObserver = ((formElement, observerName, observedElement, observerOptions, callbackFunction) => {
  let observer = null;
  let debounceTimeout = null;
  let observerLog = new Map();
  const checkForRunawayObserver = () => {
    const now = Date.now() / 3000 | 0;
    if (observerLog.has(now)) {
      if (observerLog.get(now) >= 5) {
        return true;
      }
      let newCount = observerLog.get(now);
      newCount++;
      observerLog.set(now, newCount);
    } else {
      observerLog.set(now, 1);
    }
    return false;
  };
  const debounceMutationObserver = records => {
    if (checkForRunawayObserver(observerLog)) {
      observer.disconnect();
      (0,debugHelper/* addDebugLog */.v)(`Out of control observer: ${observerName}`, formElement);
    } else {
      clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => callbackFunction(records), 500);
    }
  };
  const initObserver = () => {
    observer = new MutationObserver(debounceMutationObserver);
    observer.observe(observedElement, observerOptions);
  };
  const disconnect = () => {
    observer.disconnect();
  };
  initObserver();
  return {
    disconnect
  };
});
;// CONCATENATED MODULE: ./src/objects/price.js

/* harmony default export */ const price = ((formElement, passedPriceElement, checkStateOfAllPrices) => {
  let priceElement = passedPriceElement;
  let displayPrice = null;
  let observer = null;
  const isInDom = () => {
    return priceElement.closest('BODY') !== null;
  };
  const stopProductPriceManagement = () => {
    if (observer) {
      observer.disconnect();
    }
  };
  const insertPriceInDom = () => {
    if (displayPrice === '') {
      priceElement.innerHTML = '';
    } else {
      priceElement.innerHTML = displayPrice;
    }
  };
  const handleProductPriceMutation = records => {
    let fixPrice = false;
    let nodeChange = false;
    records.forEach(record => {
      if (record.type === 'characterData') {
        fixPrice = true;
      }
      if (record.removedNodes.length > 0 || record.addedNodes.length > 0) {
        nodeChange = true;
      }
    });
    if (fixPrice) {
      insertPriceInDom();
    }
    if (nodeChange) {
      checkStateOfAllPrices();
    }
  };
  const initProductPriceManagementIfNecessary = () => {
    if (observer === null) {
      observer = safeObserver(formElement, 'Price element', priceElement.parentElement, {
        subtree: true,
        childList: true,
        characterData: true
      }, handleProductPriceMutation);
    }
  };
  const updateProductPrice = passedDisplayPrice => {
    displayPrice = passedDisplayPrice;
    insertPriceInDom();
    initProductPriceManagementIfNecessary();
  };
  return {
    isInDom,
    getElement: () => priceElement,
    updateProductPrice,
    stopProductPriceManagement
  };
});
// EXTERNAL MODULE: ./src/helpers/priceHelpers.js
var priceHelpers = __webpack_require__(8996);
;// CONCATENATED MODULE: ./src/helpers/mathHelper.js
const multiply = (valueOne, valueTwo) => {
  return Math.round(valueOne * valueTwo); // round to handle floating point error
};
;// CONCATENATED MODULE: ./src/objects/priceDisplay.js






/* harmony default export */ const objects_priceDisplay = ((windowWrapper, settings, formElement, eventEmitter, variantSelector, addToCartButton) => {
  let containerElement = null;
  let shopMoneyFormat = null;
  let potentialPriceElementSelectors = [];
  let prices = [];
  let priceValue = null;
  let displayPrice = null;
  let timeout = null;
  let capturedInitialPotentialPriceElements = false;
  let filteredPotentialPriceElements = false;
  const stopProductPriceManagement = () => {
    prices.forEach(price => price.stopProductPriceManagement());
  };
  const isExistingPriceElement = testElement => {
    let hasMatch = false;
    prices.forEach(price => {
      if (price.getElement() === testElement) {
        hasMatch = true;
      }
    });
    return hasMatch;
  };
  const checkStateOfAllPrices = () => {
    const newPrices = [];
    prices.forEach(price => {
      if (price.isInDom()) {
        newPrices.push(price);
      } else {
        price.stopProductPriceManagement();
      }
    });
    prices = newPrices;
    const newRawPriceElements = getRawPriceElements();
    if (newRawPriceElements.length !== prices.length) {
      newRawPriceElements.forEach(newRawPriceElement => {
        if (!isExistingPriceElement(newRawPriceElement)) {
          prices.push(price(formElement, newRawPriceElement, checkStateOfAllPrices));
        }
      });
    }
  };
  const getUpdatePrice = newPriceValue => {
    const generalSettings = settings.getGeneralSettings();
    if (generalSettings?.multi_currency_gift_cards_active === true) {
      return (0,priceHelpers/* formatInDisplayCurrency */.vK)(windowWrapper, newPriceValue);
    } else {
      return (0,priceHelpers/* baseToDisplayCurrency */.Tz)(windowWrapper, newPriceValue);
    }
  };
  const updateProductPrice = newPriceValue => {
    const displayPrice = getUpdatePrice(newPriceValue);
    if (settings.customFunctionIsDefined('updatePrice')) {
      const customPriceUpdateFunction = settings.getCustomFunction('updatePrice');
      customPriceUpdateFunction(newPriceValue, displayPrice);
    } else {
      checkStateOfAllPrices();
      (0,debugHelper/* addDebugLog */.v)(`Updating price in ${prices.length} elements`, formElement);
      prices.forEach(price => {
        price.updateProductPrice(displayPrice);
      });
    }
  };
  const getRawPriceElements = () => {
    const returnPrices = [];
    potentialPriceElementSelectors.forEach(selector => {
      const element = containerElement.querySelector(selector);
      if (element) {
        returnPrices.push(element);
      }
    });
    return returnPrices;
  };
  function getElementsDisplayingPrice(targetPrice, withVisibilityCheck, element, priceElements = []) {
    if (!element) {
      return priceElements;
    }
    if (withVisibilityCheck && (0,domHelpers/* elementNotVisible */.ZQ)(element)) {
      return priceElements;
    }
    if (element.tagName !== 'SCRIPT' && element.innerText && element.innerText.replace(/[\.,\,,\s]/g, '').indexOf(targetPrice) >= 0) {
      const newPriceElements = [];
      priceElements.forEach(el => {
        if (!el.contains(element)) {
          newPriceElements.push(el);
        }
      });
      newPriceElements.push(element);
      priceElements = newPriceElements;
      const children = element.children;
      for (let i = 0; i < children.length; i++) {
        priceElements = getElementsDisplayingPrice(targetPrice, withVisibilityCheck, children[i], priceElements);
      }
    }
    return priceElements;
  }
  const createPotentialPriceElements = latestPotentialPriceElements => {
    let newPotentialPriceElements = [];
    latestPotentialPriceElements.forEach(element => {
      const elementQuerySelector = (0,domHelpers/* generateQuerySelectorV2 */.Kk)(element, containerElement);
      newPotentialPriceElements.push(elementQuerySelector);
    });
    potentialPriceElementSelectors = newPotentialPriceElements;
    (0,debugHelper/* addDebugLog */.v)(`Initial price elements ${newPotentialPriceElements.length}`, formElement);
  };
  const removeSelectorsContainedInOtherSelectors = arr => {
    return arr.filter((str, index, self) => !self.some((otherStr, otherIndex) => otherIndex !== index && otherStr.includes(str)));
  };
  const lateShowingPriceElementIsInSafeLocation = elementQuerySelector => {
    const testElement = document.querySelector(elementQuerySelector);
    return addToCartButton.getElement().contains(testElement);
  };
  const getLateShowingPriceElement = latestPotentialPriceElements => {
    let lateShowingPriceElements = [];
    latestPotentialPriceElements.forEach(element => {
      const elementQuerySelector = (0,domHelpers/* generateQuerySelectorV2 */.Kk)(element, containerElement);
      let isNew = true;
      potentialPriceElementSelectors.forEach(potentialPriceElementSelector => {
        if (potentialPriceElementSelector.indexOf(elementQuerySelector) === 0) {
          isNew = false;
        }
      });
      if (isNew && lateShowingPriceElements.indexOf(elementQuerySelector) < 0 && lateShowingPriceElementIsInSafeLocation(elementQuerySelector)) {
        lateShowingPriceElements.push(elementQuerySelector);
      }
    });
    return lateShowingPriceElements;
  };
  const filterPotentialPriceElements = latestPotentialPriceElements => {
    const lateShowingPriceElements = getLateShowingPriceElement(latestPotentialPriceElements);
    let newPotentialPriceElements = lateShowingPriceElements;
    latestPotentialPriceElements.forEach(element => {
      const elementQuerySelector = (0,domHelpers/* generateQuerySelectorV2 */.Kk)(element, containerElement);
      potentialPriceElementSelectors.forEach(potentialPriceElementSelector => {
        if (potentialPriceElementSelector.indexOf(elementQuerySelector) === 0) {
          if (newPotentialPriceElements.indexOf(elementQuerySelector) < 0) {
            newPotentialPriceElements.push(elementQuerySelector);
          }
        }
      });
    });
    newPotentialPriceElements = removeSelectorsContainedInOtherSelectors(newPotentialPriceElements);
    potentialPriceElementSelectors = newPotentialPriceElements;
    (0,debugHelper/* addDebugLog */.v)(`Filtered price elements ${newPotentialPriceElements.length}`, formElement);
  };
  const queueCapturePotentialPriceElements = () => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(capturePotentialPriceElements, 600);
  };
  const getContainerElement = () => {
    const shopifySection = (0,domHelpers/* getShopifySection */.QF)(formElement);
    if (shopifySection) {
      return shopifySection;
    }
    (0,debugHelper/* addDebugLog */.v)('No shopify section found', formElement);
    return document.body;
  };
  const capturePotentialPriceElements = () => {
    const selectedVariant = variantSelector.getSelectedVariantData();
    let selectedVariantPrice = multiply(selectedVariant.variantPrice, 100);
    if (shopMoneyFormat && shopMoneyFormat.indexOf('amount_no_decimals') >= 0) {
      if (selectedVariant.variantPrice.split('.').length > 0) {
        selectedVariantPrice = selectedVariant.variantPrice.split('.')[0];
      }
    }
    if (capturedInitialPotentialPriceElements === false) {
      const latestPotentialPriceElements = getElementsDisplayingPrice(selectedVariantPrice, false, containerElement);
      createPotentialPriceElements(latestPotentialPriceElements);
      capturedInitialPotentialPriceElements = true;
    } else if (filteredPotentialPriceElements === false && capturedInitialPotentialPriceElements && variantSelector.customAmountGiftCardVariantSelected()) {
      const latestPotentialPriceElements = getElementsDisplayingPrice(selectedVariantPrice, true, containerElement);
      filterPotentialPriceElements(latestPotentialPriceElements);
      filteredPotentialPriceElements = true;
    }
  };
  const init = async () => {
    if (!settings.customFunctionIsDefined('updatePrice')) {
      containerElement = getContainerElement();
      shopMoneyFormat = await (0,shopifyStorefrontApiHelpers/* getShopMoneyFormat */.WW)(windowWrapper, settings);
      if (!variantSelector.customAmountGiftCardVariantSelected()) {
        queueCapturePotentialPriceElements();
      }
      eventEmitter.on('SELECTED_VARIANT_CHANGE', queueCapturePotentialPriceElements);
    }
  };
  init();
  return {
    updateProductPrice,
    stopProductPriceManagement
  };
});
;// CONCATENATED MODULE: ./src/objects/addToCartButton.js




/* harmony default export */ const objects_addToCartButton = ((settings, formElement, passedAddToCartButtonElement) => {
  let addToCartButtonElement = passedAddToCartButtonElement;
  let atcAttributeObserver = null;
  let atcButtonDeleteObserver = null;
  let reacquireOriginalAtcButtonFunction = null;
  let addToCartAttributesChangedCallbackFunction = null;
  let addToCartStyleElement = null;
  let hideAddToCartButton = false;
  const isDisabled = () => {
    const hasDisabledAttribute = addToCartButtonElement.disabled;
    const pointerEventsValue = (0,domHelpers/* getNonInheritedPointerEventsValue */.I3)(addToCartButtonElement);
    const pointerEventsNone = pointerEventsValue === 'none';
    return hasDisabledAttribute || pointerEventsNone;
  };
  const isVisibleOnScreen = () => {
    if (settings.getAddToCartMustBeOnScreenDisabled()) {
      return true;
    }
    const rect = addToCartButtonElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Get the viewport dimensions
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

    // Check if the center point is within the viewport
    return centerX >= 0 && centerX <= viewportWidth && centerY >= 0 && centerY <= viewportHeight;
  };
  const setReacquireOriginalAtcButtonFunction = () => {
    if (settings.customFunctionIsDefined('reacquireOriginalAtcButton')) {
      const customReacquireOriginalAtcButton = settings.getCustomFunction('reacquireOriginalAtcButton');
      reacquireOriginalAtcButtonFunction = () => {
        return customReacquireOriginalAtcButton(formElement);
      };
    } else if (addToCartButtonElement.form !== null && addToCartButtonElement.name && formElement[addToCartButtonElement.name]) {
      const buttonName = addToCartButtonElement.name;
      reacquireOriginalAtcButtonFunction = () => {
        return formElement[buttonName];
      };
    } else if (getPrioritizedAddToCartButtons(formElement).length > 0) {
      reacquireOriginalAtcButtonFunction = () => {
        return getPrioritizedAddToCartButtons(formElement)[0];
      };
    } else {
      (0,debugHelper/* addDebugLog */.v)('Could not set reacquire atc button function ', formElement);
    }
  };
  const hideAddToCartButtonIfNecessary = () => {
    if (hideAddToCartButton) {
      if (addToCartStyleElement === null) {
        addToCartStyleElement = document.createElement('style');
      }
      if (addToCartStyleElement.closest('body') === null) {
        addToCartButtonElement.after(addToCartStyleElement);
      }
      if (!(0,domHelpers/* elementNotVisible */.ZQ)(addToCartButtonElement)) {
        addToCartStyleElement.textContent = `${getAddToCartCssSelector(addToCartButtonElement)} {display:none !important;}`;
      }
    }
  };
  const getAddToCartCssSelector = addToCartButtonElement => {
    if (settings.customFunctionIsDefined('hideAddToCartCssSelector')) {
      const getCustomCssSelector = settings.getCustomFunction('hideAddToCartCssSelector');
      return getCustomCssSelector(addToCartButtonElement);
    }
    return `${(0,domHelpers/* generateQuerySelectorV2 */.Kk)(addToCartButtonElement)}:not(.givy_send_as_gift_button)`;
  };
  const setAddToCartAttributesChangedCallbackFunction = callback => {
    addToCartAttributesChangedCallbackFunction = callback;
  };
  const handleMonitorAtcButtonAttributes = records => {
    hideAddToCartButtonIfNecessary();
    if (addToCartAttributesChangedCallbackFunction) {
      addToCartAttributesChangedCallbackFunction();
    }
  };
  const handleMonitorAtcButtonDeleted = records => {
    if (addToCartButtonElement.closest('body') === null) {
      atcAttributeObserver.disconnect();
      if (reacquireOriginalAtcButtonFunction) {
        addToCartButtonElement = reacquireOriginalAtcButtonFunction();
        monitorAtcButtonAttributes();
        hideAddToCartButtonIfNecessary();
      } else {
        (0,debugHelper/* addDebugLog */.v)('ATC button deleted and can\' reacquire', formElement);
      }
    }
  };
  const getElement = () => {
    return addToCartButtonElement;
  };
  const monitorAtcButtonAttributes = () => {
    atcAttributeObserver = safeObserver(formElement, 'ATC button attributes', addToCartButtonElement, {
      attributes: true
    }, handleMonitorAtcButtonAttributes);
  };
  const monitorAtcButtonDeleted = () => {
    atcButtonDeleteObserver = safeObserver(formElement, 'ACT button delete', formElement, {
      childList: true,
      subtree: true
    }, handleMonitorAtcButtonDeleted);
  };
  const submitForm = () => {
    if (settings.customFunctionIsDefined('submitForm')) {
      const customSubmitForm = settings.getCustomFunction('submitForm');
      customSubmitForm(addToCartButtonElement);
    } else {
      setTimeout(() => {
        // so the automatically defined 'event' object is defined in the event handler function we trigger
        addToCartButtonElement.click();
      });
    }
  };
  const shouldCreateSagButton = () => {
    if (getComputedStyle(addToCartButtonElement).position === 'absolute') {
      (0,debugHelper/* addDebugLog */.v)('Not creating SAG because ATC position absolute', formElement);
      return false;
    }
    if ((0,domHelpers/* hasAncestorOfTagName */.rE)(formElement, 'quick-add-component')) {
      (0,debugHelper/* addDebugLog */.v)('Not creating SAG because ATC in quick add form', formElement);
      return false;
    }
    return true;
  };
  const activateHideAddToCartButton = () => {
    hideAddToCartButton = true;
    hideAddToCartButtonIfNecessary();
  };
  const init = () => {
    monitorAtcButtonAttributes();
    monitorAtcButtonDeleted();
    setReacquireOriginalAtcButtonFunction();
  };
  init();
  return {
    submitForm,
    shouldCreateSagButton,
    isDisabled,
    isVisibleOnScreen,
    getElement,
    setAddToCartAttributesChangedCallbackFunction,
    activateHideAddToCartButton
  };
});
;// CONCATENATED MODULE: ./src/objects/sendAsGiftButtonMargin.js

function getShopifyPaymentButtonElement(formElement) {
  let shopifyPaymentButton = formElement.querySelector('.shopify-payment-button .shopify-payment-button__button');
  if (shopifyPaymentButton !== null) {
    return shopifyPaymentButton;
  }
  return formElement.querySelector('.shopify-payment-button button');
}
function isChildOfParent(child, parent) {
  if (child === parent || !child.parentNode || child.parentNode.nodeName === 'FORM') {
    return false;
  }
  if (child.parentNode === parent) {
    return true;
  }
  return isChildOfParent(child.parentNode, parent);
}
const getMarginTopOnShopifyPayment = (formElement, originalAddToCartButton) => {
  let distance = 0;
  const shopifyPaymentButton = getShopifyPaymentButtonElement(formElement);
  if (shopifyPaymentButton) {
    let gotIt = false;
    let element = shopifyPaymentButton;
    do {
      distance += parseInt(getComputedStyle(element).marginTop);
      element = element.parentElement;
      if (isChildOfParent(originalAddToCartButton, element)) {
        gotIt = true;
      }
    } while (gotIt === false && element.nodeName !== 'BODY');
  }
  return distance;
};
const getMarginBottomOnAddToCart = (formElement, originalAddToCartButton) => {
  let distance = 0;
  const shopifyPaymentButton = getShopifyPaymentButtonElement(formElement);
  if (shopifyPaymentButton) {
    let gotIt = false;
    let element = originalAddToCartButton;
    do {
      distance += parseInt(getComputedStyle(element).marginBottom);
      element = element.parentElement;
      if (isChildOfParent(shopifyPaymentButton, element)) {
        gotIt = true;
      }
    } while (gotIt === false && element.nodeName !== 'BODY');
  }
  if (distance > 0) {
    return distance;
  }
  return 0;
};
const getButtonMarginTop = (formElement, sendAsGiftButton, originalAddToCartButton) => {
  let marginTop = null;
  if ((0,domHelpers/* doElementsOverlapHorizontally */.$1)(originalAddToCartButton, sendAsGiftButton) && (0,domHelpers/* areElementsTouchingVertically */.Px)(originalAddToCartButton, sendAsGiftButton)) {
    const addToCartButtonComputedStyle = getComputedStyle(originalAddToCartButton);
    marginTop = '10px';
    const marginBottomOnAddToCart = getMarginBottomOnAddToCart(formElement, originalAddToCartButton);
    const marginTopOnShopifyPayment = getMarginTopOnShopifyPayment(formElement, originalAddToCartButton);
    if (marginBottomOnAddToCart > 0 || marginTopOnShopifyPayment > 0) {
      const finalMarginTop = marginBottomOnAddToCart + marginTopOnShopifyPayment - parseInt(addToCartButtonComputedStyle.marginBottom);
      if (finalMarginTop < 35) {
        marginTop = `${finalMarginTop}px`;
      }
    }
  }
  return marginTop;
};
const getButtonMarginLeft = (sendAsGiftButton, originalAddToCartButton) => {
  let marginLeft = null;
  if ((0,domHelpers/* doElementsOverlapVertically */.w6)(originalAddToCartButton, sendAsGiftButton) && (0,domHelpers/* areElementsTouchingHorizontally */.Fv)(originalAddToCartButton, sendAsGiftButton)) {
    marginLeft = '5px';
  }
  return marginLeft;
};
/* harmony default export */ const objects_sendAsGiftButtonMargin = ((formElement, sendAsGiftButton, originalAddToCartButton) => {
  const adjustMargin = () => {
    const computedMarginTop = getButtonMarginTop(formElement, sendAsGiftButton, originalAddToCartButton);
    if (computedMarginTop !== null) {
      sendAsGiftButton.style.marginTop = computedMarginTop;
    }
    const computedMarginLeft = getButtonMarginLeft(sendAsGiftButton, originalAddToCartButton);
    if (computedMarginLeft !== null) {
      sendAsGiftButton.style.marginLeft = computedMarginLeft;
    }
  };
  return {
    adjustMargin
  };
});
;// CONCATENATED MODULE: ./src/objects/sendAsGiftButton.js



/* harmony default export */ const objects_sendAsGiftButton = ((settings, eventEmitter, formElement, variantSelector, sellingPlan, addToCartButton) => {
  let sendAsGiftButton = null;
  let sagButtonAttributeObserver = null;
  let sagButtonDeletedObserver = null;
  let allSagButtonInstances = [];
  const replaceTextInButton = (button, text) => {
    replaceTextInAttributes(button, text);
    if (button.nodeName === 'INPUT') {
      button.value = text;
    } else {
      replaceTextInElement(button, text);
    }
  };
  const replaceTextInAttributes = (button, text) => {
    if (button.hasAttribute('data-button-text')) {
      button.setAttribute('data-button-text', text);
    }
  };
  const getElementNonEmptyTextNodeCount = button => {
    let textNodeCount = 0;
    const buttonChildNodes = button.childNodes;
    for (let i = 0; i < buttonChildNodes.length; i++) {
      if (buttonChildNodes[i].nodeName === '#text') {
        if (buttonChildNodes[i].nodeValue.trim() !== '') {
          textNodeCount++;
        }
      } else {
        textNodeCount += getElementNonEmptyTextNodeCount(buttonChildNodes[i]);
      }
    }
    return textNodeCount;
  };
  const replaceTextInElement = (button, text) => {
    const buttonChildNodes = button.childNodes;
    for (let i = 0; i < buttonChildNodes.length; i++) {
      if (buttonChildNodes[i].nodeName === '#text') {
        if (buttonChildNodes[i].nodeValue.trim() !== '' && buttonChildNodes[i].nodeValue.trim() !== text) {
          buttonChildNodes[i].nodeValue = text;
        }
      } else {
        replaceTextInElement(buttonChildNodes[i], text);
      }
    }
  };
  const applyPositionByMerchantStyleAdjustments = () => {
    sendAsGiftButton.style.display = 'block';
    sendAsGiftButton.style.width = '100%';
    sendAsGiftButton.style.marginTop = '10px';
    sendAsGiftButton.style.marginBottom = '10px';
  };
  const applyMerchantStyleOverrides = () => {
    const productPageStyles = settings.getProductPageStyles();
    if (productPageStyles) {
      if (productPageStyles.custom_gift_button_background_color) {
        sendAsGiftButton.style.backgroundColor = productPageStyles.gift_button_background_color;
        sendAsGiftButton.style.background = productPageStyles.gift_button_background_color;
      } else {
        sendAsGiftButton.style.backgroundColor = '#4127d5'; // givy purple
        sendAsGiftButton.style.background = '#4127d5';
      }
      if (productPageStyles.custom_gift_button_border_color) {
        sendAsGiftButton.style.borderColor = productPageStyles.gift_button_border_color;
      } else {
        sendAsGiftButton.style.borderColor = '#4127d5'; // givy purple
      }
      if (productPageStyles.custom_gift_button_font_color) {
        sendAsGiftButton.style.color = productPageStyles.gift_button_font_color;
      } else {
        sendAsGiftButton.style.color = '#ffffff';
      }
      if (productPageStyles.custom_gift_button_margin_above) {
        sendAsGiftButton.style.marginTop = `${productPageStyles.gift_button_margin_above}px`;
      }
    }
  };
  const buttonLocationSetByMerchant = () => {
    return (0,domHelpers/* findClosestInShopifySection */.Of)(addToCartButton.getElement(), '.givy_button_location', 100) !== null;
  };
  const addButtonToDom = () => {
    if (buttonLocationSetByMerchant()) {
      const givyButtonHolder = (0,domHelpers/* findClosestInShopifySection */.Of)(addToCartButton.getElement(), '.givy_button_location', 100);
      givyButtonHolder.appendChild(sendAsGiftButton);
    } else {
      addToCartButton.getElement().after(sendAsGiftButton);
    }
  };
  const disable = () => {
    sendAsGiftButton.setAttribute('disabled', true);
    sendAsGiftButton.style.opacity = .7;
  };
  const enable = () => {
    sendAsGiftButton.removeAttribute('disabled');
    sendAsGiftButton.style.opacity = 1;
    sendAsGiftButton.style.pointerEvents = 'all';
  };
  const formInSubscriptionModeAndSubscriptionGiftingDisabled = () => {
    if (settings.subscriptionGiftingEnabled()) {
      return false;
    }
    return sellingPlan.isValid() && sellingPlan.hasSelectedSellingPlan();
  };
  const noVariantSelected = () => {
    return variantSelector.getSelectedVariantData() === null;
  };
  const selectedVariantNotAvailable = () => {
    const variantData = variantSelector.getSelectedVariantData();
    if (settings.giftingDisabledWhenNoInventory()) {
      return variantData.noInventory === true;
    }
    return variantData.available === false;
  };
  const clanUpElement = () => {
    sendAsGiftButton.removeAttribute('onclick');
    sendAsGiftButton.removeAttribute('on:click');
    sendAsGiftButton.removeAttribute('name');
    sendAsGiftButton.style.display = 'initial';
    const nonEmptyTextNodeCount = getElementNonEmptyTextNodeCount(sendAsGiftButton);
    removeUnwantedElementAndAttributes(nonEmptyTextNodeCount, sendAsGiftButton, sendAsGiftButton);
  };
  const removeUnwantedElementAndAttributes = (nonEmptyTextNodeCount, button, currentElement) => {
    removeUnwantedAttributes(currentElement);
    const buttonChildNodes = Array.from(currentElement.childNodes); // so we still iterate through all even when we remove
    for (const currentChildNode of buttonChildNodes) {
      if (currentChildNode.nodeName === 'TEMPLATE') {
        currentChildNode.remove();
      } else if (typeof currentChildNode.innerText !== 'undefined' && currentChildNode.innerText.trim() === '') {
        removeNodeAndParentsWhereThereIsNoNonEmptyTextNode(button, currentChildNode);
      } else if (nonEmptyTextNodeCount > 1 && currentChildNode.nodeValue && parseFloat(currentChildNode.nodeValue.trim().replace(/^\D+/g, '')) >= 0) {
        // showing the price in the button
        removeNodeAndParentsWhereThisWasTheOnlyNonEmptyTextNode(button, currentChildNode);
      } else if (nonEmptyTextNodeCount > 1 && currentChildNode.nodeValue && ['•', '-', '–'].indexOf(currentChildNode.nodeValue.trim()) >= 0) {
        // it is a dot or a dash
        removeNodeAndParentsWhereThisWasTheOnlyNonEmptyTextNode(button, currentChildNode);
      }
      if (currentChildNode && currentChildNode.parentElement !== null) {
        removeUnwantedElementAndAttributes(nonEmptyTextNodeCount, button, currentChildNode);
      }
    }
  };
  const removeUnwantedAttributes = button => {
    if (typeof button.removeAttribute === 'function') {
      button.removeAttribute('onclick');
      button.removeAttribute(':class');
      button.removeAttribute(':disabled');
    }
  };
  const removeNodeAndParentsWhereThereIsNoNonEmptyTextNode = (button, nodeToRemove) => {
    while (nodeToRemove.parentElement !== button && getElementNonEmptyTextNodeCount(nodeToRemove.parentElement) === 0) {
      nodeToRemove = nodeToRemove.parentElement;
    }
    nodeToRemove.remove();
  };
  const removeNodeAndParentsWhereThisWasTheOnlyNonEmptyTextNode = (button, nodeToRemove) => {
    while (nodeToRemove.parentElement !== button && getElementNonEmptyTextNodeCount(nodeToRemove.parentElement) === 1) {
      nodeToRemove = nodeToRemove.parentElement;
    }
    nodeToRemove.remove();
  };
  const buttonsShouldBeDisabled = () => {
    return addToCartButton.isDisabled() || noVariantSelected() || selectedVariantNotAvailable() || formInSubscriptionModeAndSubscriptionGiftingDisabled();
  };
  const assessAndDisableButtonIfNecessary = () => {
    if (buttonsShouldBeDisabled()) {
      disable();
    } else {
      enable();
    }
  };
  const removeAnySagButtonsThatReturned = () => {
    formElement.querySelectorAll('.givy_send_as_gift_button').forEach(returnedSagButton => {
      returnedSagButton.remove();
    });
  };
  const handleMonitorSagButtonAttributes = records => {
    const t = settings.getTranslationFunction();
    replaceTextInButton(sendAsGiftButton, t('send_as_gift'));
  };
  const handleMonitorSagButtonDeleted = records => {
    if (sendAsGiftButton.closest('body') === null) {
      removeAnySagButtonsThatReturned();
      sagButtonAttributeObserver.disconnect();
      sendAsGiftButton = null;
      createSagButton();
    }
  };
  const monitorSagButtonAttributes = () => {
    sagButtonAttributeObserver = safeObserver(formElement, 'SAG button attribute', sendAsGiftButton, {
      childList: true,
      attributes: true,
      characterData: true,
      subtree: true
    }, handleMonitorSagButtonAttributes);
  };
  const monitorSagButtonDeleted = () => {
    sagButtonDeletedObserver = safeObserver(formElement, 'SAG button delete', formElement, {
      childList: true,
      subtree: true
    }, handleMonitorSagButtonDeleted);
  };
  const submitForm = () => {
    addToCartButton.submitForm();
  };
  const createSagButton = () => {
    sendAsGiftButton = addToCartButton.getElement().cloneNode(true);
    allSagButtonInstances.push(sendAsGiftButton);
    sendAsGiftButton.classList.add('givy_send_as_gift_button');
    sendAsGiftButton.addEventListener('click', evt => {
      evt.preventDefault();
      evt.stopImmediatePropagation();
      let canOpenModal = true;
      if (settings.customFunctionIsDefined('beforeOpenModal')) {
        const beforeOpenModal = settings.getCustomFunction('beforeOpenModal');
        canOpenModal = beforeOpenModal(formElement);
      }
      if (canOpenModal) {
        eventEmitter.emit('SEND_AS_GIFT_CLICKED');
      }
    });
    clanUpElement();
    assessAndDisableButtonIfNecessary();
    const t = settings.getTranslationFunction();
    replaceTextInButton(sendAsGiftButton, t('send_as_gift'));
    if (buttonLocationSetByMerchant()) {
      applyPositionByMerchantStyleAdjustments();
    }
    applyMerchantStyleOverrides();
    if (settings.customFunctionIsDefined('beforeAddSagButtonToDom')) {
      const beforeAddSagButtonToDom = settings.getCustomFunction('beforeAddSagButtonToDom');
      beforeAddSagButtonToDom(sendAsGiftButton, formElement);
    }
    addButtonToDom();
    if (!buttonLocationSetByMerchant()) {
      const sendAsGiftButtonMargin = objects_sendAsGiftButtonMargin(formElement, sendAsGiftButton, addToCartButton.getElement());
      sendAsGiftButtonMargin.adjustMargin();
    }
    monitorSagButtonAttributes();
  };
  const init = () => {
    createSagButton();
    eventEmitter.on('SELECTED_VARIANT_CHANGE', assessAndDisableButtonIfNecessary);
    eventEmitter.on('SELECTED_SELLING_PLAN_CHANGE', assessAndDisableButtonIfNecessary);
    monitorSagButtonDeleted();
    addToCartButton.setAddToCartAttributesChangedCallbackFunction(assessAndDisableButtonIfNecessary);
  };
  if (addToCartButton.shouldCreateSagButton()) {
    init();
  }
  return {
    submitForm
  };
});
;// CONCATENATED MODULE: ./src/objects/productFormLogic.js


/* harmony default export */ const objects_productFormLogic = ((formElement, productShopifyData, variantSelector, productIdInput, settings) => {
  let hasNoGiftingClass = false;
  let hasMultiCurrencyOnProductDisplayPageClass = false;
  const formIsGiftCardProduct = () => {
    return settings.isGiftCardProduct(productIdInput.getProductId());
  };
  const formIsGiftCardProductWithCustomAmount = () => {
    if (hasMultiCurrencyOnProductDisplayPageClass) {
      return false;
    }
    return settings.isGiftCardProduct(productIdInput.getProductId()) && settings.allowCustomGiftCardAmounts(productIdInput.getProductId());
  };
  const formHasProductOrGiftCardGifting = () => {
    if (hasNoGiftingClass) {
      return false;
    }
    if (settings.isGiftCardProduct(productIdInput.getProductId())) {
      if (settings.giftCardGiftingEnabled()) {
        return true;
      } else {
        (0,debugHelper/* addDebugLog */.v)('Gift card gifting not enabled', formElement);
      }
    } else {
      if (settings.productGiftingEnabled()) {
        if (settings.productIsGiftable(productIdInput.getProductId())) {
          return true;
        } else {
          (0,debugHelper/* addDebugLog */.v)('Product does not match filter', formElement);
        }
      } else {
        (0,debugHelper/* addDebugLog */.v)('Product gifting not enabled', formElement);
      }
    }
    return false;
  };
  const displaySubscriptionOptions = () => {
    if (!settings.subscriptionGiftingEnabled()) {
      return false;
    }
    const selectedVariant = variantSelector.getSelectedVariantData();
    return selectedVariant && selectedVariant.hasSellingPlanGroups;
  };
  const productRequiresSellingPlanAndSubscriptionGiftingNotActive = () => {
    if (settings.subscriptionGiftingEnabled()) {
      return false;
    }
    const productData = productShopifyData.getProductDataById(productIdInput.getProductId());
    return productData.requiresSellingPlan;
  };
  const assesIfGivyIgnoreClasses = () => {
    if (formElement.classList.contains('givy_no_gift_button')) {
      hasNoGiftingClass = true;
      (0,debugHelper/* addDebugLog */.v)('Form has no gifting class', formElement);
    }
    if ((0,domHelpers/* hasAncestorWithClass */.fw)(formElement, 'givy_no_gift_button')) {
      hasNoGiftingClass = true;
      (0,debugHelper/* addDebugLog */.v)('Ancestor has no gifting class', formElement);
    }
  };
  const assesIfMultiCurrencyOnProductPageClass = () => {
    if (document.querySelector('.givy_multi_currency_pdp') !== null) {
      hasMultiCurrencyOnProductDisplayPageClass = true;
      (0,debugHelper/* addDebugLog */.v)('Page has global multi-currency pdp class', formElement);
    }
  };
  assesIfGivyIgnoreClasses();
  assesIfMultiCurrencyOnProductPageClass();
  return {
    formIsGiftCardProduct,
    formIsGiftCardProductWithCustomAmount,
    formHasProductOrGiftCardGifting,
    displaySubscriptionOptions,
    productRequiresSellingPlanAndSubscriptionGiftingNotActive
  };
});
;// CONCATENATED MODULE: ./src/objects/reactApp.js

/* harmony default export */ const objects_reactApp = ((windowWrapper, formElement, productFormLogic, sellingPlan, eventEmitter, settings, productIdInput, variantSelector, sellingPlanShopifyData, quantitySelector) => {
  let sendAsGiftButton = null;
  let priceDisplay = null;
  let runAfterInitFunction = null;
  const setSendAsGiftButton = sag => {
    sendAsGiftButton = sag;
  };
  const setPriceDisplay = pd => {
    priceDisplay = pd;
  };
  const beforeGiftingModalOpenCallback = () => {
    if (!sellingPlan.isValid()) {
      sellingPlan.attemptGettingShopifyFormInputAgain();
    }
  };
  const submitFormForSendAsGift = () => {
    if (sellingPlan.hasSelectedSellingPlan()) {
      sellingPlan.temporarilyDisableInput();
    }
    sendAsGiftButton.submitForm();
  };
  const getProductFormQuantity = () => {
    return quantitySelector.getQuantity();
  };
  const renderReactAppAtEndOfForm = async reactApp => {
    const rootElementClass = 'givy_form_inputs_root';
    let rootElement = formElement.querySelector(`.${rootElementClass}`);
    if (!rootElement) {
      rootElement = document.createElement('div');
      rootElement.setAttribute('class', rootElementClass);
      formElement.lastChild.after(rootElement);
    }
    const {
      createRoot
    } = await Promise.all(/* import() */[__webpack_require__.e(316), __webpack_require__.e(29)]).then(__webpack_require__.t.bind(__webpack_require__, 7029, 19));
    const root = createRoot(rootElement);
    root.render(reactApp);
  };
  const onVariantChange = variantId => {
    loadReactApp('SELECTED_VARIANT_CHANGE', variantId);
  };
  const onSendAsGiftClicked = () => {
    loadReactApp('SEND_AS_GIFT_CLICKED', null);
  };
  const setInitializeReactAppEmitters = () => {
    eventEmitter.on('SELECTED_VARIANT_CHANGE', onVariantChange);
    eventEmitter.on('SEND_AS_GIFT_CLICKED', onSendAsGiftClicked);
  };
  const loadReactApp = (originalEvent, firstArg) => {
    eventEmitter.remove('SEND_AS_GIFT_CLICKED', onSendAsGiftClicked);
    eventEmitter.remove('SELECTED_VARIANT_CHANGE', onVariantChange);
    const modalLoaded = () => {
      eventEmitter.remove('GIFTING_MODAL_LOAD', modalLoaded);
      eventEmitter.emit(originalEvent, firstArg);
    };
    eventEmitter.on('GIFTING_MODAL_LOAD', modalLoaded);
    loadAndAddReactAppToDom();
  };
  const prefetchSoTheModalLoadQuicker = () => {
    sellingPlan.prefetchSellingPlanDataByIdIfNecessary(productIdInput.getProductId());
  };
  const loadAndAddReactAppToDom = async () => {
    await sellingPlan.prefetchSellingPlanDataByIdIfNecessary(productIdInput.getProductId());
    const AppModule = await Promise.all(/* import() */[__webpack_require__.e(316), __webpack_require__.e(746), __webpack_require__.e(766)]).then(__webpack_require__.bind(__webpack_require__, 4766));
    const App = AppModule.default;
    await renderReactAppAtEndOfForm(/*#__PURE__*/react.createElement(App, {
      windowWrapper: windowWrapper,
      isGiftCardProduct: productFormLogic.formIsGiftCardProduct(),
      isGiftCardProductWithCustomAmount: productFormLogic.formIsGiftCardProductWithCustomAmount(),
      hasProductGifting: productFormLogic.formHasProductOrGiftCardGifting(),
      displaySubscriptionOptions: productFormLogic.displaySubscriptionOptions()
      // custom amount gift card
      ,
      updateProductPriceOnPage: amount => priceDisplay.updateProductPrice(amount),
      stopProductPriceManagement: () => priceDisplay.stopProductPriceManagement(),
      selectFirstVariant: () => variantSelector.getVariantSelectorManager().selectFirstVariant()
      // gifting
      ,
      submitFormForSendAsGift: submitFormForSendAsGift,
      productSellingPlanData: sellingPlanShopifyData.getAllSellingPlanDataForProduct(productIdInput.getProductId()),
      initialSelectedSellingPlanId: () => sellingPlan.getSelectedSellingPlanId(),
      videoMessageInputTarget: formElement
      // both
      ,
      getSelectedVariantData: () => variantSelector.getSelectedVariantData(),
      getProductFormQuantity: () => getProductFormQuantity(),
      settings: settings,
      eventEmitter: eventEmitter,
      beforeGiftingModalOpenCallback: beforeGiftingModalOpenCallback
    }));
  };
  const init = async () => {
    setInitializeReactAppEmitters();
    if (runAfterInitFunction) {
      runAfterInitFunction();
    }
  };
  return {
    init,
    setSendAsGiftButton,
    setPriceDisplay,
    prefetchSoTheModalLoadQuicker,
    setAfterInitFunction: passedFunction => runAfterInitFunction = passedFunction
  };
});
;// CONCATENATED MODULE: ./src/objects/productForm.js














/* harmony default export */ const objects_productForm = (async (windowWrapper, initiatedForms, addToInitiatedForms, settings, productShopifyData, sellingPlanShopifyData, jsPrototypeOverrides, initialFormElement) => {
  let formElement = initialFormElement;
  let reactApp = null;
  let isFirstTimeSeeingForm = true;
  let addToCartButton = null;
  let sendAsGiftButton = null;
  let productIdInput = null;
  let variantSelector = null;
  let quantitySelector = null;
  let sellingPlan = null;
  let priceDisplay = null;
  let eventEmitter = null;
  let productFormLogic = null;
  const isNewForm = () => {
    return formElement && typeof formElement.givyProductForm === 'undefined';
  };
  const setIsFirstTimeSeeingForm = () => {
    const formSelector = (0,domHelpers/* generateQuerySelectorV2 */.Kk)(formElement);
    const isFirstTime = initiatedForms.indexOf(formSelector) < 0;
    if (isFirstTime) {
      addToInitiatedForms(formSelector);
    }
    isFirstTimeSeeingForm = isFirstTime;
  };
  const markFormAsTaken = () => {
    formElement.givyProductForm = true;
    setIsFirstTimeSeeingForm();
  };
  const setOnInitialProductIdEmitters = async () => {
    await productIdInput.trySetProductIdAndPrefetchProductDataWithoutVariantId();
    if (productIdInput.productIdIsSet()) {
      eventEmitter.emit('PRODUCT_ID_SET');
    } else {
      (0,debugHelper/* addDebugLog */.v)('Product id not set - will get it using variant id when available', formElement);
      const onInitialVariantSet = async () => {
        eventEmitter.remove('INITIAL_VARIANT_ID_SET', onInitialVariantSet);
        const selectedVariantId = variantSelector.getSelectedVariantId();
        await productIdInput.setProductIdAndPrefetchProductDataUsingVariantId(selectedVariantId);
        eventEmitter.emit('PRODUCT_ID_SET');
      };
      eventEmitter.on('INITIAL_VARIANT_ID_SET', onInitialVariantSet);
    }
  };
  const setOnInitialProductIdListeners = () => {
    const onInitialProductSet = () => {
      eventEmitter.remove('PRODUCT_ID_SET', onInitialProductSet);
      if (productFormLogic.formIsGiftCardProductWithCustomAmount()) {
        variantSelector.initVariantSelectorManagerIfNotBefore();
      }
      if (productFormLogic.formHasProductOrGiftCardGifting()) {
        if (productFormLogic.productRequiresSellingPlanAndSubscriptionGiftingNotActive()) {
          (0,debugHelper/* addDebugLog */.v)('Product requires selling plan', formElement);
        } else {
          if (addToCartButton && shouldHideAddToCartButton()) {
            addToCartButton.activateHideAddToCartButton();
          }
          if (productFormLogic.formHasProductOrGiftCardGifting()) {
            sendAsGiftButton = objects_sendAsGiftButton(settings, eventEmitter, formElement, variantSelector, sellingPlan, addToCartButton);
            reactApp.setSendAsGiftButton(sendAsGiftButton);
          }
          reactApp.prefetchSoTheModalLoadQuicker();
        }
      }
    };
    eventEmitter.on('PRODUCT_ID_SET', onInitialProductSet);
  };
  const setOnInitialVariantIdEmitters = async () => {
    if (variantSelector.hasSelectedVariantId()) {
      await eventEmitter.emit('INITIAL_VARIANT_ID_SET', false);
    } else {
      (0,debugHelper/* addDebugLog */.v)('Variant id not set', formElement);
      const onVariantChange = async () => {
        eventEmitter.remove('SELECTED_VARIANT_CHANGE', onVariantChange);
        await eventEmitter.emit('INITIAL_VARIANT_ID_SET', true);
      };
      eventEmitter.on('SELECTED_VARIANT_CHANGE', onVariantChange);
    }
  };
  const setOnInitialVariantIdListeners = () => {
    const onInitialVariantSet = manualEvent => {
      eventEmitter.remove('INITIAL_VARIANT_ID_SET', onInitialVariantSet);
      if (productFormLogic.formIsGiftCardProductWithCustomAmount()) {
        if (productFormLogic.formIsGiftCardProduct()) {
          priceDisplay = objects_priceDisplay(windowWrapper, settings, formElement, eventEmitter, variantSelector, addToCartButton);
          reactApp.setPriceDisplay(priceDisplay);
          if (!manualEvent && variantSelector.customAmountGiftCardVariantSelected()) {
            if (isFirstTimeSeeingForm) {
              variantSelector.getVariantSelectorManager().selectFirstVariant(true);
            } else {
              (0,debugHelper/* addDebugLog */.v)('Seen this form already - not selecting first variant - opening modal', formElement);
              reactApp.setAfterInitFunction(() => {
                const selectedVariant = variantSelector.getSelectedVariantData();
                eventEmitter.emit('SELECTED_VARIANT_CHANGE', selectedVariant.variantId);
              });
            }
          }
        }
      }
    };
    eventEmitter.on('INITIAL_VARIANT_ID_SET', onInitialVariantSet);
  };
  const shouldHideAddToCartButton = () => {
    const hideForGiftCard = productFormLogic.formIsGiftCardProduct() && productFormLogic.formHasProductOrGiftCardGifting() && settings.hideGiftCardAddToCartButton();
    const hideForGiftedProducts = !productFormLogic.formIsGiftCardProduct() && productFormLogic.formHasProductOrGiftCardGifting() && settings.hideGiftedProductAddToCartButton();
    return hideForGiftCard || hideForGiftedProducts;
  };
  const getAddToCardButtonsForForm = () => {
    if (settings.customFunctionIsDefined('getAddToCardButtonsForForm')) {
      const getAddToCardButtonsForFormFunction = settings.getCustomFunction('getAddToCardButtonsForForm');
      return getAddToCardButtonsForFormFunction(formElement);
    }
    return getPrioritizedAddToCartButtons(formElement);
  };
  const createAddToCardButtonForForm = () => {
    if (formElement === null) {
      return null;
    }
    const foundAddToCartButtonElements = getAddToCardButtonsForForm();
    if (foundAddToCartButtonElements.length > 0) {
      if (foundAddToCartButtonElements.length > 1) {
        (0,debugHelper/* addDebugLog */.v)('Multiple add to cart buttons, choosing one', formElement);
      }
      return objects_addToCartButton(settings, formElement, foundAddToCartButtonElements[0]);
    }
    return null;
  };
  const isValidForm = () => {
    if (isNewForm()) {
      if (addToCartButton !== null) {
        if (variantSelector.isValid()) {
          return true;
        } else {
          (0,debugHelper/* addDebugLog */.v)('No variant select element found in form', formElement);
        }
      } else {
        (0,debugHelper/* addDebugLog */.v)('Add to cart buttons not valid', formElement);
      }
    }
    return false;
  };
  const init = async () => {
    markFormAsTaken();

    // order of these matters
    setOnInitialProductIdListeners();
    await setOnInitialProductIdEmitters();
    setOnInitialVariantIdListeners();
    setOnInitialVariantIdEmitters();
    reactApp.init();
    variantSelector.initEventDispatchIfRequired(eventEmitter);
    sellingPlan.initEventDispatchIfExists(eventEmitter);
  };
  eventEmitter = (0,objects_eventEmitter/* default */.Z)();
  addToCartButton = createAddToCardButtonForForm();
  productIdInput = objects_productIdInput(formElement, productShopifyData);
  variantSelector = objects_variantSelector(settings, formElement, productIdInput, productShopifyData, jsPrototypeOverrides, addToCartButton);
  quantitySelector = objects_quantitySelector(formElement);
  sellingPlan = sellingPlanSelector(formElement, jsPrototypeOverrides, productShopifyData, sellingPlanShopifyData);
  productFormLogic = objects_productFormLogic(formElement, productShopifyData, variantSelector, productIdInput, settings);
  reactApp = objects_reactApp(windowWrapper, formElement, productFormLogic, sellingPlan, eventEmitter, settings, productIdInput, variantSelector, sellingPlanShopifyData, quantitySelector);
  return {
    isValidForm,
    init
  };
});
;// CONCATENATED MODULE: ./src/index.js



const windowWrapper = objects_window();
const src_page = page(windowWrapper);
const initProductForms = async () => {
  const potentialForms = src_page.getNewPotentialForms();
  for (const potentialForm of potentialForms) {
    const productForm = await objects_productForm(windowWrapper, src_page.getInitiatedForms(), src_page.addToInitiatedForms, src_page.getSettings(), src_page.getProductShopifyData(), src_page.getSellingPlanShopifyData(), src_page.getJsPrototypeOverrides(), potentialForm);
    if (productForm.isValidForm()) {
      productForm.init();
    }
  }
};
const newFormObserverCallback = () => {
  initProductForms(src_page.getSettings(), src_page.getProductShopifyData());
};
src_page.onPageReady(() => {
  src_page.appBlockDetected(() => {
    src_page.initPage();
    src_page.onTranslationsReady(async () => {
      src_page.initNewFormObserver(newFormObserverCallback);
      initProductForms();
    });
  });
});
})();

__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ })()
;