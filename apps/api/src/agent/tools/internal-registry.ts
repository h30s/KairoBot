import { getCurrentTime, calculate, executeCode, bash } from "./basic-system.js";
import { webSearch } from "./web-search.js";
import { fetchWebPage, httpRequest, dnsLookup } from "./http-dns.js";
import { getWeather, wikipediaSearch, currencyConverter } from "./live-info.js";
import { parseDocument } from "./document-parser.js";
import {
  jsonParser,
  textAnalyzer,
  generateUuid,
  transformText,
} from "./text-data.js";
import { unitConverter, randomGenerator } from "./conversions-random.js";

export const internalTools: Record<string, any> = {
  get_current_time: getCurrentTime,
  calculate: calculate,
  web_search: webSearch,
  fetch_web_page: fetchWebPage,
  http_request: httpRequest,
  dns_lookup: dnsLookup,
  execute_code: executeCode,
  get_weather: getWeather,
  wikipedia_search: wikipediaSearch,
  currency_converter: currencyConverter,
  bash: bash,
  parse_document: parseDocument,
  json_parser: jsonParser,
  text_analyzer: textAnalyzer,
  generate_uuid: generateUuid,
  transform_text: transformText,
  unit_converter: unitConverter,
  random_generator: randomGenerator,
};
