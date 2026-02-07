import AxiosMockAdapter from "axios-mock-adapter";
import API from "../api/api";

export const mock = new AxiosMockAdapter(API);
