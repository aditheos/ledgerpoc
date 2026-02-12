sap.ui.define(['sap/fe/test/ListReport'], function(ListReport) {
    'use strict';

    var CustomPageDefinitions = {
        actions: {},
        assertions: {}
    };

    return new ListReport(
        {
            appId: 'com.aditheos.ledgerpoc.accounts',
            componentId: 'AccountsList',
            contextPath: '/Accounts'
        },
        CustomPageDefinitions
    );
});